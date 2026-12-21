"use client";

import { useState } from "react";
import type { ProjectData } from "@/types/portfolio";
import MotionReveal from "./MotionReveal";
import SectionHeading from "./SectionHeading";
import ProjectCard from "./ProjectCard";
import ProjectModal from "./ProjectModal";

export default function ProjectsSection({
  projects,
}: {
  projects: ProjectData[];
}) {
  const [selectedProject, setSelectedProject] = useState<ProjectData | null>(
    null
  );

  if (!projects.length) return null;

  return (
    <section id="projects" className="py-16 lg:py-24 scroll-mt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        <MotionReveal>
          <SectionHeading
            eyebrow="Projects"
            title="Selected work."
            subtitle="Kisi bhi card pe click karke full details, tech stack aur live links dekho."
          />
        </MotionReveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {projects.map((project, idx) => (
            <MotionReveal
              key={project.id}
              delay={Math.min(idx * 0.06, 0.3)}
              className="h-full"
            >
              <ProjectCard
                project={project}
                onSelect={setSelectedProject}
              />
            </MotionReveal>
          ))}
        </div>
      </div>

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}