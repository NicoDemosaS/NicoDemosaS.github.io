---
title: "Um AP Wi-Fi de laboratório, do zero"
description: "hostapd, dnsmasq, nftables e um captive portal em Flask pra estudar ataque em rede sem fio sem encostar na rede de ninguém."
date: 2026-12-13
lang: pt
cover: /covers/lab-wifi.png
tags: [wifi, redes, lab, linux]
draft: true
---

<!-- REVISAR: os arquivos abaixo são exemplos no formato do lab. Troque pelos teus arquivos reais antes de publicar. -->

Pra estudar ataque em Wi-Fi (rede aberta, captive portal, evil twin) eu precisava de uma rede que fosse **minha**, onde eu pudesse quebrar tudo sem atrapalhar ninguém. Então montei um ponto de acesso do zero num Linux, sem roteador pronto, pra entender cada peça.

> Lab isolado, com equipamento e dispositivos meus. Testar isso em rede dos outros é crime, e não tem nada de didático.

## As peças

| Peça | Função |
|---|---|
| `hostapd` | Coloca a placa Wi-Fi em modo AP e anuncia a rede |
| `dnsmasq` | Entrega IP (DHCP) e responde DNS pros clientes |
| `nftables` | Faz o NAT pra internet e segura quem ainda não passou pelo portal |
| Flask | O captive portal, a página que aparece antes de liberar a navegação |

O fluxo fica assim: o celular conecta, ganha IP do `dnsmasq`, tenta abrir qualquer site em HTTP e o `nftables` desvia ele pro portal. Depois de aceitar, o IP entra numa lista de liberados e a navegação flui normal pelo NAT.

## 1. O ponto de acesso

Antes de tudo, tirar a placa do controle do NetworkManager, senão ele briga com o `hostapd`:

```bash
nmcli dev set wlan1 managed no
```

O `hostapd.conf` mínimo pra uma rede aberta (aberta de propósito, é o cenário de captive portal):

```ini
interface=wlan1
driver=nl80211
ssid=LAB-WIFI
hw_mode=g
channel=6
auth_algs=1
wmm_enabled=1
```

## 2. DHCP e DNS

O `dnsmasq` cuida dos dois na interface do AP:

```ini
interface=wlan1
bind-interfaces
dhcp-range=10.10.0.10,10.10.0.100,255.255.255.0,12h
dhcp-option=option:router,10.10.0.1
dhcp-option=option:dns-server,10.10.0.1
server=1.1.1.1
```

## 3. NAT e o "pedágio" com nftables

Aqui tá o coração do captive portal. Um *set* guarda os IPs liberados. Quem não tá nele e tenta HTTP é desviado pro portal na porta 8080, e o encaminhamento pra internet só vale pra quem tá liberado:

```nft
table inet portal {
  set liberados {
    type ipv4_addr
    flags timeout
    timeout 2h
  }

  chain prerouting {
    type nat hook prerouting priority dstnat;
    iifname "wlan1" ip saddr != @liberados tcp dport 80 dnat ip to 10.10.0.1:8080
  }

  chain forward {
    type filter hook forward priority filter; policy drop;
    ct state established,related accept
    iifname "wlan1" ip saddr @liberados oifname "eth0" accept
  }

  chain postrouting {
    type nat hook postrouting priority srcnat;
    oifname "eth0" masquerade
  }
}
```

O `timeout 2h` faz a liberação expirar sozinha, igual Wi-Fi de aeroporto.

## 4. O portal

Um Flask pequeno que responde qualquer caminho com a página do portal e, no aceite, coloca o IP do cliente no set:

```python
import ipaddress
import subprocess
from flask import Flask, request

app = Flask(__name__)

PAGE = """<h1>LAB-WIFI</h1>
<form method="post"><button name="aceito" value="1">Aceitar e navegar</button></form>"""

@app.route("/", defaults={"path": ""}, methods=["GET", "POST"])
@app.route("/<path:path>", methods=["GET", "POST"])
def portal(path):
    if request.method == "POST" and request.form.get("aceito"):
        ip = ipaddress.ip_address(request.remote_addr)  # valida antes de passar pro nft
        if ip in ipaddress.ip_network("10.10.0.0/24"):
            subprocess.run(["nft", "add", "element", "inet", "portal", "liberados", f"{{ {ip} }}"], check=True)
            return "Liberado! Pode navegar."
    return PAGE

app.run(host="10.10.0.1", port=8080)
```

Validar o IP antes de mandar pro `nft` não é frescura: tudo que vem do cliente é entrada não confiável.

## 5. Subir e derrubar com um comando

Deixei dois scripts pra o lab ser reproduzível. O de subida, resumido:

```bash
#!/usr/bin/env bash
set -e
ip addr add 10.10.0.1/24 dev wlan1
ip link set wlan1 up
sysctl -w net.ipv4.ip_forward=1
nft -f portal.nft
dnsmasq -C dnsmasq.conf
hostapd -B hostapd.conf
python3 portal.py &
```

O de derrubar faz o caminho inverso (mata os processos, `nft delete table inet portal`, desliga o forward e devolve a placa pro NetworkManager).

## O que eu aprendi

- **Celular detecta portal sozinho.** Android e iOS fazem uma requisição HTTP de teste ao conectar. Como o `nftables` desvia, o sistema percebe e abre o portal automaticamente.
- **HTTPS não dá pra desviar limpo.** Se o cliente tenta um site HTTPS, o portal não tem o certificado daquele domínio e o navegador reclama. Por isso portal de verdade depende do teste HTTP do sistema.
- **Rede aberta é muito exposta.** Sem WPA, o tráfego entre o cliente e o AP vai sem criptografia. Dá pra ver isso na prática com Wireshark na própria máquina do AP, e é o ponto de partida pros próximos estudos.

No próximo post dá pra ir pro lado do ataque: o que muda quando alguém sobe um AP com o mesmo nome (evil twin) e como o cliente decide em qual conectar.
