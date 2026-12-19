/*
  Runs before the page is drawn, so a visitor who chose light mode or another
  language never sees the wrong one first. The choices are saved by src/lib/preferences.ts.
*/
const script = `try{
var h=document.documentElement,l=localStorage.getItem("kofi-language"),t=localStorage.getItem("kofi-theme");
if(t==="light"){h.dataset.theme="light";var m=document.querySelector('meta[name="theme-color"]');if(m)m.content="#ffffff"}
if(l==="fr"||l==="sw"||l==="no"){h.lang=l;h.dataset.translating=""}
}catch(e){}`;

export function PreferencesScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
