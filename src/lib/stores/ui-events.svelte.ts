class UIEvents {
  newPromptRequestedAt = $state<number | null>(null);

  requestNewPrompt() {
    this.newPromptRequestedAt = Date.now();
  }
}

export const uiEvents = new UIEvents();
