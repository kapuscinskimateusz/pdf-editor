import { getRequiredElement } from './utils/getRequiredElement.ts'
import { html } from './utils/html.ts'

import { setupCounter } from './components/counter.ts'

const app = getRequiredElement<HTMLDivElement>('#app')

app.innerHTML = html`
    <div>
        <h1>Vite + TypeScript</h1>
        <div class="card">
            <button id="counter2" type="button"></button>
        </div>
        <p class="read-the-docs">
            Click on the Vite and TypeScript logos to learn more
        </p>
    </div>
`
const counter = getRequiredElement<HTMLButtonElement>('#counter', app)

setupCounter(counter)
