import type {ReactNode,ReactElement} from "react";
export default function PillNav(props:{
 items:{label:string;href:string}[];activeHref:string;ariaLabel:string;
 logo:ReactNode;logoHref:string;logoAlt:string;menuLabels:[string,string];
 theme:"light"|"dark";barColor:string;intro:boolean;bounce:number;stretch:number;
}):ReactElement;
