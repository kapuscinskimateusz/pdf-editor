import './styles/main.css'

import { getRequiredElement } from './utils/getRequiredElement.ts'
import { html } from './utils/html.ts'
import { addPdfFiles } from './state.ts'

import { setupDropzone } from './components/dropzone.ts'
import { setupPdfInput } from './components/pdfInput.ts'
import { renderPdfGrid, setupPdfGridSorting } from './components/pdfGrid.ts'
import { setupPdfSave } from './components/pdfSave.ts'

const app = getRequiredElement<HTMLDivElement>('#app')

app.innerHTML = html`
    <div>
        <label for="pdf-input" class="btn btn--primary btn--large"
            >Wybierz plik PDF</label
        >
        <input
            id="pdf-input"
            type="file"
            accept="application/pdf"
            multiple
            style="display: none;"
        />
    </div>

    <div class="dropzone" id="pdf-dropzone">Przeciągnij pliki PDF tutaj</div>

    <div class="pdf-grid" id="pdf-grid"></div>

    <button type="button" id="pdf-save" class="btn btn--primary btn--large">
        Zapisz PDF
    </button>
`

const pdfInput = getRequiredElement<HTMLInputElement>('#pdf-input', app)
const dropzone = getRequiredElement<HTMLDivElement>('#pdf-dropzone', app)
const pdfGrid = getRequiredElement<HTMLDivElement>('#pdf-grid', app)
const pdfSave = getRequiredElement<HTMLButtonElement>('#pdf-save', app)

async function addPdfFilesAndRender(files: File[]) {
    await addPdfFiles(files)
    renderPdfGrid(pdfGrid)
}

setupPdfInput(pdfInput, addPdfFilesAndRender)
setupDropzone(dropzone, addPdfFilesAndRender)
setupPdfGridSorting(pdfGrid)
setupPdfSave(pdfSave)
