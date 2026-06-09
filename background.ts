chrome.runtime.onInstalled.addListener(() => {
  chrome.sidePanel
    .setPanelBehavior({ openPanelOnActionClick: true })
    .catch((error) => console.error("Failed to enable side panel on action click:", error))
})

chrome.action.onClicked.addListener(async (tab) => {
  if (!tab.id) return

  try {
    await chrome.sidePanel.open({ tabId: tab.id })
  } catch (error) {
    console.error("Failed to open side panel:", error)
  }
})
