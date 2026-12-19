"use client";
import {useT} from "./Idioma";
import "./edition.css";

export function Amanhecer(){
 const t=useT();
 return <section id="inicio" className="edition">
  <a className="edition-news" href="#versoes">Vinovim Windows Format · {t("Em breve")}</a>
  <div className="edition-page">
   <h1>{t("Formate o Windows")}<br/>{t("sem pen-drive.")}</h1>
   <div className="edition-copy">
    <p>{t("Formatar, reinstalar e reparar")}<br/>Windows 10 &amp; 11.</p>
    <div><a href="#experimente">{t("Experimente a app")}</a><a href="#como-funciona">{t("Como funciona")}</a></div>
    <small>Windows x64 / ARM64</small>
   </div>
   <div className="edition-art" aria-hidden="true">
    <div className="edition-print"><div/></div>
    <span>ISO</span>
   </div>
  </div>
  <div className="edition-index">{["Windows 10","Windows 11","x64","ARM64","ISO","UEFI","BitLocker","Wi-Fi","Intel","AMD","Snapdragon","NTFS","GPT","SSD","HDD","Windows RE"].map(label=><span key={label}>{label}</span>)}</div>
 </section>;
}
