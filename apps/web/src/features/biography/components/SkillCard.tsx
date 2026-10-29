import type { Skills } from 'content-collections';
import { SkillLevelBar } from './SkillLevelBar';

type Skill = Skills['skills'][number];

type SkillCardProps = {
  skill: Skill;
};

export function SkillCard({ skill }: SkillCardProps) {
  return (
    <li className="border-cutout-hole border p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="text-lg font-bold">{skill.name}</h3>
        <span className="text-cutout-hole text-sm font-bold">
          {skill.level}
        </span>
      </div>
      <SkillLevelBar level={skill.level} name={skill.name} />
    </li>
  );
}
