import type { TFunction } from 'i18next';
import { Challenge } from './challenges';

/** Human-readable lines describing a challenge, in the current language. */
export function describeChallenge(ch: Challenge, t: TFunction) {
  const goal =
    ch.goal.type === 'win'
      ? t('challenges.goalWin')
      : ch.goal.type === 'home'
        ? t('challenges.goalHome', { count: ch.goal.count })
        : t('challenges.goalCapture', { count: ch.goal.count });
  const extras = [ch.noLoss && t('challenges.noLoss'), ch.maxTurns && t('challenges.maxTurns', { count: ch.maxTurns })]
    .filter(Boolean)
    .join(' · ');
  const rules = `${t(`setup.${ch.ruleset}`)} · ${t(`setup.${ch.dice}`)}${ch.twoColor ? ` · ${t('setup.traditional')}` : ''}`;
  const opponents = t('challenges.opponents', { list: ch.opponents.map((d) => t(`setup.${d}`)).join(', ') });
  const partner = ch.partner ? t('challenges.partner', { level: t(`setup.${ch.partner}`) }) : '';
  return { goal, extras, rules, opponents, partner };
}
