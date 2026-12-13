---
title: "Um AP Wi-Fi de laboratório, do zero"
description: "hostapd, dnsmasq, nftables e um captive portal em Flask pra estudar ataque em rede sem fio sem encostar na rede de ninguém — construindo cada camada na mão pra entender o que um roteador esconde."
date: 2026-12-13
lang: pt
cover: /covers/lab-wifi.png
tags: [wifi, redes, lab, linux]
---

Pra estudar ataque em Wi-Fi (rede aberta, captive portal, evil twin) eu precisava de uma rede que fosse **minha**, onde eu pudesse quebrar tudo sem atrapalhar ninguém. Então montei um ponto de acesso do zero num Linux, sem roteador pronto, pra entender cada peça.

> **Regra de laboratório:** AP + captive portal são exatamente as mesmas peças de um *evil twin*. A diferença entre estudo e crime é *onde* você aponta. Rode sempre em adaptador e dispositivos seus, numa rede isolada. Em rede que não é sua, é crime — e não tem nada de didático.

O que eu usei:

- **Adaptador USB** Comfast CF-WU785AC — chipset **MediaTek MT7612U**, driver mainline `mt76x2u` (faz modo AP em 2.4 e 5 GHz).
- Interface do AP nesta máquina: `wlx40a5ef5c0593`. Saída de internet (uplink): `enp2s0` (ethernet).

## Um roteador são 4 trabalhos separados

A receita parece longa porque, no Linux, cada camada de um roteador é um programa diferente. Esse foi o mapa mental que organizou tudo pra mim:

| Camada | Componente | Função |
|---|---|---|
| L2 — rádio | **hostapd** | faz a placa virar AP: beacons, association, handshake, chaves. O único insubstituível. |
| L3 — endereço | **ip addr** + **dnsmasq** | IP do AP + entrega IP aos clientes (DHCP) e resolve nomes (DNS) |
| L3/L4 — saída | **ip_forward** + **nft masquerade** | repassa pacotes (forwarding) + traduz a origem (NAT) |
| App | **Flask** | a página do captive portal |

O `nmcli dev wifi hotspot` faz tudo isso por baixo do pano. Fazer na mão dá **controle e visibilidade** — que era o objetivo.

## Passo 1 — Confirmar que o adaptador serve

Antes de configurar nada: a placa faz modo AP? Em quais canais? Qual o regdomain?

```bash
ip -br link                                     # achar a interface (wlx... = USB)
sudo lsusb | grep -i mediatek                   # confirmar o chip
lsmod | grep mt76                               # confirmar o driver
iw list | grep -A 12 "Supported interface"      # procurar "* AP"
iw reg get                                      # regdomain atual
export WIFI=wlx40a5ef5c0593                      # atalho pro nome longo
```

Nesta máquina: chip `0e8d:7612`, driver `mt76x2u`, e os modos suportados incluem `* AP`. O regdomain inicial `country 00` (mundo) marca quase tudo como `PASSIVE-SCAN` ("no IR"): a placa **ouve mas não transmite beacon**. Nesse estado só 2.4 GHz canais ~1–9 funcionam e 5 GHz fica travado. Conserta no passo 2.

## Passo 2 — Preparar a interface

Dois bloqueios:

1. **Regdomain.** `country 00` deixa tudo passivo. Setar `BR` aplica a regulamentação real e libera a transmissão.
2. **Controle exclusivo do rádio.** NetworkManager e wpa_supplicant mandam na placa; o AP precisa dela sozinho, senão dá `nl80211: Could not configure driver mode`.

```bash
sudo iw reg set BR
iw reg get                          # 5 GHz deve perder o PASSIVE-SCAN
nmcli dev set $WIFI managed no
nmcli dev status | grep $WIFI       # deve mostrar "unmanaged"
sudo pkill -f "wpa_supplicant.*$WIFI"
```

Com `country BR` liberou: 2.4 GHz canais 1–13; 5 GHz 36–48 (indoor) e 149–165 (sem DFS, melhores pra lab — os de 52 a 140 exigem DFS e dão dor de cabeça).

## Passo 3 — hostapd, o coração do AP

O `hostapd` emite beacon, aceita association, roda o handshake e instala as chaves. Rodar em foreground com `-dd` mostra cada etapa ao vivo — ótimo pra estudar.

A config é de uma rede **aberta** (de propósito: captive portal roda em rede aberta). Uma pegadinha boba me custou tempo: o hostapd **não aceita comentário na mesma linha** de `chave=valor`. Só uma por linha.

```ini
interface=wlx40a5ef5c0593
driver=nl80211
ssid=LAB_AP
country_code=BR
ieee80211d=1
hw_mode=g
channel=6
ieee80211n=1
wmm_enabled=1
auth_algs=1
```

Rede aberta = **ausência** das 4 linhas de WPA (`wpa`, `wpa_key_mgmt`, `rsn_pairwise`, `wpa_passphrase`). Comentar só a senha não funciona — tem que tirar as quatro.

```bash
sudo hostapd -dd ~/ap.conf
```

Deu certo quando aparece `Using interface ... ssid "LAB_AP"`, depois `interface state ...->ENABLED` e `AP-ENABLED`. O terminal trava (foreground) e a rede aparece no celular.

**Pegadinha do rfkill.** Se vier `WLAN soft blocked` / `Could not yet enable interface ... due to rfkill` com uma cascata de `Network is down (-100)`, o rádio está desligado por software (setar `unmanaged` no NM às vezes dispara isso):

```bash
sudo rfkill unblock wlan
rfkill list            # tem que virar "Soft blocked: no"
```

Detalhe que me divertiu: no log, o `Beacon head - hexdump` traz `4c 41 42 5f 41 50` = `LAB_AP` em ASCII, e o `privacy=0` confirma rede aberta. Dá pra ler o beacon byte a byte.

## Passo 4 — DHCP + DNS com dnsmasq

Sintoma clássico: **o cliente conecta mas não pega IP**. Association (L2) não é a mesma coisa que ter rede (L3). Faltam duas coisas: um IP no próprio AP e um servidor DHCP. Numa segunda aba (a primeira está presa no hostapd):

```bash
export WIFI=wlx40a5ef5c0593
sudo ip addr add 10.10.0.1/24 dev $WIFI     # o AP precisa ser alguém na rede

sudo dnsmasq -d -i $WIFI --bind-interfaces --except-interface=lo \
  --dhcp-range=10.10.0.50,10.10.0.150,255.255.255.0,12h \
  --dhcp-option=3,10.10.0.1 \
  --dhcp-option=6,10.10.0.1 \
  --dhcp-authoritative
```

O `-d` deixa em foreground; `-i` com `--bind-interfaces` escuta só na interface do AP (pra não brigar com o `systemd-resolved` na porta 53); `--dhcp-option=3` é o gateway e `=6` o DNS, ambos apontando pro AP. Reconectar o celular mostra o handshake no log: `DHCPDISCOVER → DHCPOFFER → DHCPREQUEST → DHCPACK`.

**Armadilha que quebrou o DNS da máquina inteira:** instalar o dnsmasq pelo `apt` **habilita e sobe o serviço** `dnsmasq.service`, que escuta em `0.0.0.0:53` e briga com o `systemd-resolved`. O comando manual amarrado à interface é seguro; o serviço é que atrapalha:

```bash
sudo systemctl disable --now dnsmasq     # roda uma vez
```

Um reboot limpa todo o estado temporário (regdomain, unmanaged, IP, hostapd, dnsmasq). Nada permanente quebra.

## Passo 5 — NAT + forwarding (saída pra internet)

- `net.ipv4.ip_forward=1` é a **permissão** pro kernel repassar pacotes entre interfaces.
- `masquerade` (NAT) é a **tradução**: reescreve a origem `10.10.0.x` pro IP do uplink, senão a resposta não volta.

```bash
sudo sysctl -w net.ipv4.ip_forward=1
sudo nft add table ip labnat
sudo nft add chain ip labnat post '{ type nat hook postrouting priority 100 ; }'
sudo nft add rule  ip labnat post ip saddr 10.10.0.0/24 oifname "enp2s0" masquerade
```

Troque `enp2s0` pela interface com internet. Nesse ponto o celular já navega.

## Passo 6 — O captive portal

São três peças:

1. **DNS hijack** — o dnsmasq responde *qualquer* domínio com o IP do AP (`--address=/#/10.10.0.1`). Tudo que o cliente acessa cai no nosso servidor.
2. **Servidor web local** em `10.10.0.1:80` — serve a página e redireciona o resto.
3. **Detecção do SO** — ao conectar, o aparelho testa uma URL conhecida: Android bate em `connectivitycheck.gstatic.com/generate_204` (espera um HTTP `204`), Apple em `captive.apple.com/hotspot-detect.html` (espera "Success"), Windows em `www.msftconnecttest.com/connecttest.txt`. Quando a resposta não é a esperada — porque interceptamos — o SO conclui "tem portal" e **abre o popup de login sozinho**.

O fluxo: conecta → SO faz o probe → DNS hijack manda pro `10.10.0.1` → o servidor responde um redirect em vez do 204 → o popup abre.

Um detalhe que fecha o raciocínio: **HTTPS não é interceptado** (TLS dá erro de certificado). É por isso que os portais dependem do probe HTTP do SO pra disparar o popup, em vez de tentar um MITM.

O portal acima **mostra** a página mas ainda não *bloqueia* a internet — o NAT libera geral. Pra virar portal de verdade, a camada seguinte é uma tabela `filter` com a chain `forward` em `policy drop`, aceitando só `established`, um set `@autorizados` e o tráfego pro próprio AP; o `/login` do Flask adiciona o IP do cliente ao set com `nft add element`.

## Os scripts

Pra o lab ser reproduzível, consolidei os passos 2–6 num script idempotente, com três modos: `up` (AP aberto com internet), `portal` (+ DNS hijack + redirect da porta 80) e `down` (derruba tudo e devolve a interface ao NetworkManager).

```bash
#!/usr/bin/env bash
# lab-ap.sh — sobe/derruba um Access Point de laboratório no adaptador USB.
#   sudo ./lab-ap.sh up       AP aberto com internet (NAT), DNS normal
#   sudo ./lab-ap.sh portal   idem + DNS hijack + redirect :80 (captive portal)
#   sudo ./lab-ap.sh down     derruba tudo e devolve a interface ao NetworkManager
set -euo pipefail

# ---- ajuste estas 2 linhas se mudar de máquina --------------------
WIFI=wlx40a5ef5c0593     # interface do adaptador USB = o AP
UPLINK=enp2s0            # interface COM internet = a saída (NAT)
# -------------------------------------------------------------------
APIP=10.10.0.1
SUBNET=10.10.0.0/24
CONF=/etc/hostapd/lab-ap.conf
RUN=/run/lab-ap

need_root() { [ "$(id -u)" = 0 ] || { echo "rode com sudo"; exit 1; }; }

up() {
  local mode="${1:-normal}"
  mkdir -p "$RUN"

  rfkill unblock wlan                       # rádio ligado
  iw reg set BR                             # regdomain Brasil

  nmcli dev set "$WIFI" managed no || true  # tirar das mãos do NM/wpa_supplicant
  pkill -f "wpa_supplicant.*$WIFI" || true
  sleep 1

  ip addr flush dev "$WIFI"                 # dar IP ao próprio AP
  ip addr add "$APIP/24" dev "$WIFI"
  ip link set "$WIFI" up

  cat > "$CONF" <<EOF
interface=$WIFI
driver=nl80211
ssid=LAB_AP
country_code=BR
ieee80211d=1
hw_mode=g
channel=6
ieee80211n=1
wmm_enabled=1
auth_algs=1
EOF

  hostapd -B -P "$RUN/hostapd.pid" "$CONF"  # background; à mão use -dd pra ver o log

  local hijack=()
  [ "$mode" = portal ] && hijack=(--address=/#/"$APIP")   # DNS hijack só no modo portal
  dnsmasq --pid-file="$RUN/dnsmasq.pid" \
    --interface="$WIFI" --bind-interfaces --except-interface=lo \
    "${hijack[@]}" \
    --dhcp-range=10.10.0.50,10.10.0.150,255.255.255.0,12h \
    --dhcp-option=3,"$APIP" --dhcp-option=6,"$APIP" \
    --dhcp-authoritative

  sysctl -qw net.ipv4.ip_forward=1          # forwarding + NAT
  nft add table ip labnat 2>/dev/null || true
  nft flush table ip labnat
  nft add chain ip labnat post '{ type nat hook postrouting priority 100 ; }'
  nft add rule  ip labnat post ip saddr "$SUBNET" oifname "$UPLINK" masquerade

  if [ "$mode" = portal ]; then             # redireciona todo HTTP pro servidor local
    nft add chain ip labnat pre '{ type nat hook prerouting priority -100 ; }'
    nft add rule  ip labnat pre iifname "$WIFI" tcp dport 80 redirect to :80
    echo "OK: LAB_AP em modo PORTAL. Agora rode:  sudo python3 portal.py"
  else
    echo "OK: LAB_AP no ar (aberto, canal 6). Saída via $UPLINK."
  fi
}

down() {
  [ -f "$RUN/dnsmasq.pid" ] && kill "$(cat "$RUN/dnsmasq.pid")" 2>/dev/null || pkill -f "dnsmasq.*$WIFI" || true
  [ -f "$RUN/hostapd.pid" ] && kill "$(cat "$RUN/hostapd.pid")" 2>/dev/null || pkill -x hostapd || true
  nft delete table ip labnat 2>/dev/null || true
  sysctl -qw net.ipv4.ip_forward=0
  ip addr flush dev "$WIFI" 2>/dev/null || true
  nmcli dev set "$WIFI" managed yes || true
  rm -rf "$RUN"
  echo "OK: AP derrubado, interface devolvida ao NetworkManager."
}

need_root
case "${1:-}" in
  up)     up normal ;;
  portal) up portal ;;
  down)   down ;;
  *)      echo "uso: sudo $0 up|portal|down"; exit 1 ;;
esac
```

E o portal em si — um Flask mínimo em `10.10.0.1:80`. Os endpoints de detecção dos SOs respondem com redirect, que é o que faz o popup abrir:

```python
#!/usr/bin/env python3
# portal.py — captive portal minimo. Roda em 10.10.0.1:80.
from flask import Flask, request, redirect

app = Flask(__name__)
PORTAL = "http://10.10.0.1/portal"

PAGE = """<!doctype html><html lang="pt-br"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>LAB_AP — Acesso</title></head><body>
<h2>Rede LAB_AP</h2>
<p>Faça login para acessar a internet.</p>
<form method="POST" action="/login">
<input name="user" placeholder="usuário" autocomplete="off">
<input name="pass" type="password" placeholder="senha">
<button type="submit">Entrar</button></form>
<small>Ambiente de estudo.</small></body></html>"""

# endpoints de deteccao dos SOs -> o redirect faz o aparelho abrir o popup
@app.route("/generate_204")               # Android
@app.route("/gen_204")
@app.route("/hotspot-detect.html")        # Apple / iOS
@app.route("/connecttest.txt")            # Windows
@app.route("/ncsi.txt")
def deteccao():
    return redirect(PORTAL, code=302)

@app.route("/portal")
def portal():
    return PAGE

@app.route("/login", methods=["POST"])
def login():
    ip = request.remote_addr
    print(f"[login] {ip} user={request.form.get('user')!r}")
    # Num portal com enforcement, aqui você autorizaria o IP no firewall:
    #   subprocess.run(["nft","add","element","inet","labfw","autorizados",f"{{ {ip} }}"])
    return "<h1>Autorizado. Pode navegar.</h1>"

@app.route("/", defaults={"path": ""})
@app.route("/<path:path>")
def catch_all(path):
    return redirect(PORTAL, code=302)

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=80)
```

## O que eu aprendi lendo os logs

A parte mais interessante não foi subir o AP — foi o que o hostapd já loga sozinho. Com ele rodando, aparecem linhas assim o tempo todo:

```
RX frame da=ff:ff:ff:ff:ff:ff sa=b2:76:e5:84:8c:fa bssid=ff:ff:ff:ff:ff:ff
  freq=2437 ssi_signal=-15 fc=0x40 seq_ctrl=0x6090 stype=4 (WLAN_FC_STYPE_PROBE_REQ)
Ignore Probe Request due to DS Params mismatch: chan=6 != ds.chan=7
```

Isso é um **celular por perto procurando redes** (probe request), e o meu AP está ouvindo o ar e logando. Lendo campo a campo:

| Campo | Significado |
|---|---|
| `stype=4 / fc=0x40` | subtipo 4 = Probe Request |
| `sa=b2:76:...` | origem = o celular. O `b2` tem o bit *locally administered* ligado → **MAC randomizado**, não é o real |
| `ssi_signal=-15` | RSSI (força do sinal) = proximidade. -15 é coladíssimo; -55 é mais longe |
| `seq_ctrl=0x6090` | número de sequência, incrementa a cada quadro — costura quadros do mesmo rádio mesmo com o MAC trocando |
| `ds.chan=7` | o canal onde o celular acha que está; varia porque ele varre todos procurando redes |

A sacada: o celular **randomiza o MAC pra não ser rastreado**, mas a combinação de *information elements* que ele anuncia (as taxas suportadas, os IEs de fabricante) junto com o número de sequência e o RSSI é uma **impressão digital que sobrevive à randomização**. Ou seja: o log do meu hostapd já estava, sem querer, fazendo um mini sniffer de probe request. Esse é o ponto de partida do próximo projeto — fingerprinting de dispositivo apesar da randomização de MAC.

No próximo post dá pra ir pro lado do ataque: o que muda quando alguém sobe um AP com o mesmo nome (evil twin) e como o cliente decide em qual conectar.
