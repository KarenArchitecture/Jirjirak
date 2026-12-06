"use client";
import {HeroSection} from "../../legacy/features/landing/sections/HeroSection";
import {WhatWeBuildSection} from "../../legacy/features/landing/sections/WhatWeBuildSection";
import {FeaturedProjectsSection} from "../../legacy/features/landing/sections/FeaturedProjectsSection";
import {CaseStudySection} from "../../legacy/features/landing/sections/CaseStudySection";
import {AboutSection} from "../../legacy/features/landing/sections/AboutSection";
import {JournalSection} from "../../legacy/features/landing/sections/JournalSection";
import {ContactSection} from "../../legacy/features/landing/sections/ContactSection";
import type {ProjectItem} from "../../legacy/features/landing/components/featured-models/types";

export function HomeVisual({projects, allowDemoProjects}: {projects: ProjectItem[] | null; allowDemoProjects: boolean}){
  return <div className="w-full">
    <HeroSection/><WhatWeBuildSection/>
    <div style={{contentVisibility:"auto",containIntrinsicSize:"1px 1200px"}}><FeaturedProjectsSection initialProjects={projects} allowDemoProjects={allowDemoProjects}/></div>
    <div style={{contentVisibility:"auto",containIntrinsicSize:"1px 1000px"}}><CaseStudySection/></div>
    <div style={{contentVisibility:"auto",containIntrinsicSize:"1px 800px"}}><AboutSection variant="landing"/></div>
    <div style={{contentVisibility:"auto",containIntrinsicSize:"1px 800px"}}><JournalSection/></div>
    <div style={{contentVisibility:"auto",containIntrinsicSize:"1px 1100px"}}><ContactSection/></div>
  </div>;
}
