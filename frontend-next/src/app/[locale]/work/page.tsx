import View from "../../../legacy/pages/Work";
import {pageMetadata,type PageProps} from "../../../lib/page-metadata";
import {getPublishedProjects} from "../../../lib/projects";
export const dynamic = "force-dynamic";

export function generateMetadata({params}:PageProps){return pageMetadata(params,"work");}
export default async function Page(){return <View projects={await getPublishedProjects()}/>;}
