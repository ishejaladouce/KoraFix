/*
  Runs before the page is drawn, so a visitor who chose light mode never sees
  the dark one first. The choice is saved by src/lib/preferences.ts.
*/
const script = `try{
if(localStorage.getItem("kofi-theme")==="light"){document.documentElement.dataset.theme="light";var m=document.querySelector('meta[name="theme-color"]');if(m)m.content="#f4f4f4"}
}catch(e){}`;

export function PreferencesScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
