import HighlighterLabel from '../../components/HighlighterLabel/HighlighterLabel';
import { projects } from '../../data/projectsContent';
import ProjectFolder from './ProjectFolder';
import './Projects.css';

export default function Projects() {
  return (
    <section className="section-view projects" id="projects" aria-labelledby="projects-heading">
      <div className="section-view__inner projects__inner">
        <div className="projects__header">
          <div>
            <div className="section-heading-row">
              <span className="section-heading-num" aria-hidden="true">
                04
              </span>
              <HighlighterLabel>Projects</HighlighterLabel>
            </div>
            <h2 id="projects-heading" className="section-view__title projects__title" tabIndex={-1}>
              Selected work.
            </h2>
          </div>
        </div>

        <ProjectFolder projects={projects} />
      </div>
    </section>
  );
}
