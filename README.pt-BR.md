![ARA 1045 demo](assets/demo.gif)

# ARA 1045 — Monitor de Água Potável

[English](README.md) · [Português](README.pt-BR.md) · [Español](README.es.md)

![logo](assets/logo.svg)

**Um painel de estação de tratamento para seus indicadores.** TypeScript · local/private · `127.0.0.1:10450` · EN/PT/ES

## O que faz

ARA 1045 acompanha indicadores de água potável — cloro livre, pH, turbidez e coliformes — contra faixas de referência comuns, gerando pontuação de 0–100 e alertas em linguagem simples.

## Como rodar

Demo determinística offline:

```sh
./bin/ara1045 demo
```

```json
{
  "readings": {
    "chlorine_mg_l": 0.6,
    "ph": 7.2,
    "turbidity_ntu": 0.8,
    "coliforms_cfu_100ml": 0,
    "temperature_c": 21
  },
  "overall": "ok",
  "score": 100,
  "params": [
    {
      "key": "chlorine",
      "value": 0.6,
      "unit": "mg/L",
      "level": "ok",
      "range": "0.2–2"
    },
    {
      "key": "ph",
      "value": 7.2,
      "unit": "",
  ...
```

Comando principal com o exemplo incluso:

```sh
./bin/ara1045 evaluate exemplo/leituras.json
```

Interface web (inglês padrão, seletor EN/PT/ES, preferência salva):

```sh
./bin/ara1045 serve   # http://127.0.0.1:10450
```

Print:

![print](assets/print.png)

Gráfico gerado pelo próprio código (comando `grafico`):

![grafico](assets/grafico.svg)

## API (só local)

- `GET /api/health` → `{"ok":true,"agente":"ara1045","porta":10450}`
- `GET /api/demo`
- `POST /api/evaluate` with the same JSON shape as `exemplo/leituras.json`

## Testes

```sh
make check
```

`make check` roda os testes (incluindo cobertura trilíngue de UI/READMEs), regenera `assets/grafico.svg` e compara, e executa a demo e o comando principal no exemplo.

## Privacidade

Roda só em `127.0.0.1:10450`. Sem nuvem, sem telemetria, sem requisições externas, só biblioteca padrão, zero dependências. Seus dados nunca saem da sua máquina.

## Limites honestos

As faixas são orientação operacional comum, não a norma oficial do seu país. Este monitor não substitui análise laboratorial, a concessionária nem a vigilância sanitária. Se houver coliformes ou aviso oficial, siga a orientação oficial.

## Licença

MIT © 2026 allyxzs. Veja [LICENSE](LICENSE).
