import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = ["native", "toggle", "label", "menu", "option"]

  connect() {
    this.isOpen = false
    this.element.dataset.statusSelectReady = "true"
    this.renderSelection()
    this.handleDocumentClick = this.handleDocumentClick.bind(this)
    document.addEventListener("click", this.handleDocumentClick)
  }

  disconnect() {
    document.removeEventListener("click", this.handleDocumentClick)
    this.isOpen = false
    delete this.element.dataset.statusSelectReady
    delete this.element.dataset.statusSelectOpen
  }

  toggle() {
    this.isOpen ? this.close(true) : this.open()
  }

  open() {
    if (this.isOpen) return

    this.menuTarget.hidden = false
    this.isOpen = true
    this.element.dataset.statusSelectOpen = "true"
    this.toggleTarget.setAttribute("aria-expanded", "true")

    const option = this.selectedOption || this.optionTargets[0]
    if (option) option.focus()
  }

  close(returnFocus = false) {
    if (!this.isOpen) return

    this.menuTarget.hidden = true
    this.isOpen = false
    delete this.element.dataset.statusSelectOpen
    this.toggleTarget.setAttribute("aria-expanded", "false")

    if (returnFocus) this.toggleTarget.focus()
  }

  select(event) {
    const value = event.currentTarget.dataset.statusSelectValue

    this.nativeTarget.value = value
    this.nativeTarget.dispatchEvent(new Event("change", { bubbles: true }))
    this.renderSelection(value)
    this.close(true)
  }

  onLabelClick(event) {
    if (!this.isReady) return

    event.preventDefault()
    this.toggle()
  }

  onToggleKeydown(event) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault()
      this.open()
    }
  }

  onOptionKeydown(event) {
    switch (event.key) {
      case "Escape":
        event.preventDefault()
        this.close(true)
        break
      case "ArrowDown":
        event.preventDefault()
        this.focusOptionAt(this.focusedOptionIndex + 1)
        break
      case "ArrowUp":
        event.preventDefault()
        this.focusOptionAt(this.focusedOptionIndex - 1)
        break
      case "Home":
        event.preventDefault()
        this.focusOptionAt(0)
        break
      case "End":
        event.preventDefault()
        this.focusOptionAt(this.optionTargets.length - 1)
        break
      case "Tab":
        this.close(false)
        break
    }
  }

  handleDocumentClick(event) {
    if (this.isOpen && !this.element.contains(event.target)) this.close(false)
  }

  get isReady() {
    return this.element.dataset.statusSelectReady === "true"
  }

  get focusedOptionIndex() {
    return this.optionTargets.indexOf(document.activeElement)
  }

  get selectedOption() {
    return this.optionTargets.find(
      (option) => option.dataset.statusSelectValue === this.nativeTarget.value
    )
  }

  renderSelection(value = this.nativeTarget.value) {
    const selected = this.optionTargets.find(
      (option) => option.dataset.statusSelectValue === value
    )

    if (selected) {
      const label = selected.querySelector(".status-select-option-label")
      if (label) this.labelTarget.textContent = label.textContent.trim()
    }

    this.optionTargets.forEach((option) => {
      option.setAttribute(
        "aria-selected",
        String(option.dataset.statusSelectValue === value)
      )
    })
  }

  focusOptionAt(index) {
    const options = this.optionTargets
    if (options.length === 0) return

    const position = ((index % options.length) + options.length) % options.length
    options[position].focus()
  }
}
