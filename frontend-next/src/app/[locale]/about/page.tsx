import View from "../../../legacy/pages/About";
import {pageMetadata,type PageProps} from "../../../lib/page-metadata";

export function generateMetadata({params}:PageProps){return pageMetadata(params,"about");}
export default function Page(){return <View/>;}
