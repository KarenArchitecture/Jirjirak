import View from "../../../legacy/pages/Contact";
import {pageMetadata,type PageProps} from "../../../lib/page-metadata";

export function generateMetadata({params}:PageProps){return pageMetadata(params,"contact");}
export default function Page(){return <View/>;}
