import View from "../../../legacy/pages/Journal";
import {pageMetadata,type PageProps} from "../../../lib/page-metadata";

export function generateMetadata({params}:PageProps){return pageMetadata(params,"journal");}
export default function Page(){return <View/>;}
