"use client";
import {HeroSection} from "../../legacy/features/landing/sections/HeroSection";
import {WhatWeBuildSection} from "../../legacy/features/landing/sections/WhatWeBuildSection";
import {FeaturedProjectsSection} from "../../legacy/features/landing/sections/FeaturedProjectsSection";
import {CaseStudySection} from "../../legacy/features/landing/sections/CaseStudySection";
import type {ProjectItem} from "../../legacy/features/landing/components/featured-models/types";

export function HomeVisual({projects}: {projects: ProjectItem[] | null}){
  return <div className="w-full">
    <HeroSection/><WhatWeBuildSection/>
    <div style={{contentVisibility:"auto",containIntrinsicSize:"1px 1200px"}}><FeaturedProjectsSection initialProjects={projects}/></div>
    <div style={{contentVisibility:"auto",containIntrinsicSize:"1px 1000px"}}><CaseStudySection/></div>
  </div>;
}
