# QA visual — desktop, mobile e overflow

Objetivo: não entregar "parece bonito no meu monitor". Verifique de verdade.

## Checklist

- [ ] `npm run build` (ou build do projeto) passa sem erro de tipo.
- [ ] Desktop em 1440px: hierarquia, alinhamento e grid corretos.
- [ ] Mobile em 390px: nada cortado, nada com scroll horizontal.
- [ ] Header não cobre o conteúdo (`padding-top` compatível com a altura fixa).
- [ ] Botões e links têm hover e foco visíveis.
- [ ] Contraste de texto ≥ 4.5:1.
- [ ] Formulários: labels, erros inline, `aria-invalid`, alvos de 44px.
- [ ] Estados de loading, vazio e erro existem e são legíveis.
- [ ] Fontes carregaram de verdade (compare com o fallback).
- [ ] Imagens/ícones têm `alt` ou `aria-hidden`.
- [ ] `prefers-reduced-motion` respeitado.
- [ ] Nenhum emoji usado como ícone de UI.
- [ ] Nenhum texto placeholder/lorem.
- [ ] Cards com alturas diferentes alinham CTA pelo rodapé.

## Screenshot com Edge/Chrome headless

Windows (Edge):

```powershell
$edge = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'

& $edge --headless=new --disable-gpu --force-device-scale-factor=1 `
  --hide-scrollbars --window-size=1440,2000 `
  --screenshot="$env:TEMP\desktop.png" "http://localhost:3000"

& $edge --headless=new --disable-gpu --force-device-scale-factor=1 `
  --hide-scrollbars --window-size=390,2400 `
  --screenshot="$env:TEMP\mobile.png" "http://localhost:3000"
```

Atenção: o `--window-size` do headless pode ser afetado pelo DPI do Windows.
Se o print cortar o layout, use CDP com `Emulation.setDeviceMetricsOverride`
(veja abaixo) em vez de confiar só no `--window-size`.

## Medir overflow horizontal (CDP)

1. Suba o navegador com debug remoto:

```powershell
Start-Process -FilePath 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe' `
  -ArgumentList '--headless=new','--disable-gpu','--remote-debugging-port=9222',
  '--user-data-dir=C:\Users\SEU_USUARIO\AppData\Local\Temp\edge-cdp',
  '--window-size=390,900','http://localhost:3000'
```

2. Rode este script Node (Node 22+ tem `WebSocket` global):

```js
const http = require('http')

http.get('http://localhost:9222/json', (res) => {
  let data = ''
  res.on('data', (c) => (data += c))
  res.on('end', () => {
    const page = JSON.parse(data).find((p) => p.url.startsWith('http://localhost:3000'))
    const ws = new WebSocket(page.webSocketDebuggerUrl)
    ws.onopen = () => {
      ws.send(JSON.stringify({
        id: 1,
        method: 'Runtime.evaluate',
        params: {
          returnByValue: true,
          expression: `(() => {
            const vw = innerWidth
            const offenders = [...document.querySelectorAll('*')]
              .map((el) => {
                const r = el.getBoundingClientRect()
                return { tag: el.tagName, cls: String(el.className).slice(0, 100),
                         left: Math.round(r.left), right: Math.round(r.right) }
              })
              .filter((o) => o.right > vw + 1 || o.left < -1)
              .slice(0, 20)
            return { vw, docScroll: document.documentElement.scrollWidth, offenders }
          })()`,
        },
      }))
    }
    ws.onmessage = (e) => {
      const msg = JSON.parse(e.data)
      if (msg.id === 1) {
        console.log(JSON.stringify(msg.result.result.value, null, 2))
        process.exit(0)
      }
    }
  })
})
```

Resultado saudável: `docScroll === vw` e `offenders` vazio (ou só elementos
decorativos dentro de `overflow-hidden`).

## Emular mobile de verdade (CDP)

```js
await send('Emulation.setDeviceMetricsOverride', {
  width: 390,
  height: 844,
  deviceScaleFactor: 1,
  mobile: true,
})
```

Sem isso, o screenshot headless no Windows pode renderizar em ~492px CSS e
recortar em 390px, dando a falsa impressão de overflow.

## Playwright (alternativa)

Se o projeto já tiver Playwright:

```ts
import { chromium } from '@playwright/test'

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
await page.goto('http://localhost:3000')
const overflow = await page.evaluate(
  () => document.documentElement.scrollWidth > window.innerWidth,
)
await page.screenshot({ path: 'mobile.png', fullPage: true })
if (overflow) throw new Error('Overflow horizontal em 390px')
await browser.close()
```

## O que olhar no screenshot

1. O olho cai no título e depois no CTA? Se cair em um badge colorido, a
   hierarquia está errada.
2. Existe espaço em branco suficiente entre seções ou tudo está grudado?
3. As colunas têm a mesma altura e os CTAs alinham?
4. O texto secundário está legível ou parece desabilitado?
5. O header está translúcido sem perder contraste?
6. No mobile, os botões ocupam a largura de forma confortável?
7. Algum elemento encosta na borda da tela?
