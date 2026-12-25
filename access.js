// A fragment-only navigation does not normally load a new document.
window.addEventListener("hashchange", () => location.reload());

const notice = document.getElementById("notice");
const fragment = location.hash;

async function openEditor() {
  if (!/^#k=[0-9a-f]{64}$/.test(fragment)) return;
  if (!window.crypto?.subtle) {
    notice.textContent = "請用支援安全連線的新版瀏覽器開啟專屬連結。";
    return;
  }
  notice.textContent = "正在開啟編輯器…";
  const response = await fetch("./editor.bin", { cache: "no-store", credentials: "omit", redirect: "error" });
  if (!response.ok) throw new Error("Editor unavailable");
  const data = new Uint8Array(await response.arrayBuffer());
  const bytes = Uint8Array.from(fragment.slice(3).match(/../g), pair => parseInt(pair, 16));
  const key = await crypto.subtle.importKey("raw", bytes, "AES-GCM", false, ["decrypt"]);

  // Only authenticated content from the same-origin bundle may populate the editor.
  let plain;
  try {
    plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: data.subarray(0, 12) }, key, data.subarray(12));
  } catch {
    notice.textContent = "無法開啟編輯器，請確認使用的是最新的完整專屬連結。";
    return;
  }
  if (fragment !== location.hash) return;
  const { html, js } = JSON.parse(new TextDecoder().decode(plain));
  const source = URL.createObjectURL(new Blob([js], { type: "text/javascript" }));
  const entry = document.querySelector(".entry");
  try {
    document.body.innerHTML = html;
    await import(source);
  } catch (error) {
    document.body.replaceChildren(entry);
    throw error;
  } finally {
    URL.revokeObjectURL(source);
  }
}

openEditor().catch(() => {
  notice.textContent = "編輯器載入失敗，請檢查網路連線並重新整理。";
});
