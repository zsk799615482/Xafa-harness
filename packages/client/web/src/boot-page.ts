import css from './boot-page.module.css'

export class BootPage {
  private readonly root: HTMLDivElement

  constructor(container: HTMLElement) {
    this.root = container.ownerDocument.createElement('div')
    this.root.dataset.dshBoot = ''
    container.append(this.root)
  }

  fail(): void {
    this.root.className = css.boot ?? ''
    this.root.setAttribute('role', 'alert')
    this.root.textContent = '工作台未能启动。请刷新页面重试；若仍无法打开，请联系管理员。'
  }

  dispose(): void {
    this.root.remove()
  }
}
