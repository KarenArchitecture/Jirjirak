import View from "../../../legacy/pages/Services";
import {pageMetadata,type PageProps} from "../../../lib/page-metadata";

export function generateMetadata({params}:PageProps){return pageMetadata(params,"services");}
export default function Page(){return <View/>;}
