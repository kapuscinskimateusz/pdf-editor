export function getRequiredElement<T extends HTMLElement>(
    selector: string,
    parent: ParentNode = document
) {
    const el = parent.querySelector<T>(selector)

    if (!el) throw new Error(`Element not found: ${selector}`)

    return el
}
