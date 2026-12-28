'use strict';
// 누가 무엇을 할 수 있는가. 모든 처리가 여기를 지난다(설계 11.2)
const ACTS = [
  'file.import', 'file.download', 'survey.edit', 'version.exclude', 'final.set', 'pii.reveal',
  'doc.create', 'backup.run', 'backup.restore', 'setting.edit', 'audit.view', 'survey.view',
  'doc.view', 'file.link', 'watch.read', 'app.quit',
];

// policy.surveys(actor): 볼 수 있는 조사 번호들. null이면 전부
function makeAuthorize({ surveys = () => null, can = () => true } = {}) {
  const surveyFilter = actor => {
    const ids = surveys(actor);
    return ids === null ? null : ids ?? [];
  };

  // target: 없으면(undefined) 조사를 가리키지 않는 일, null이면 어느 조사인지 모르는 것
  function authorize(actor, act, target) {
    if (!ACTS.includes(act)) return false;
    if (target !== undefined) {
      const ids = surveyFilter(actor);
      if (ids !== null && !ids.includes(target)) return false;
    }
    return can(actor, act, target) === true;
  }

  return { authorize, surveyFilter };
}

module.exports = { ACTS, makeAuthorize };
