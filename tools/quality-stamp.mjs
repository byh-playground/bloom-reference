// 게임 레포 quality-stamp.json 스키마 검증. quality-check와 drift-report가 공유한다.
// 스탬프 규약 원본은 quality/templates/quality-stamp.md다.
export const STAMP_SCHEMA_VERSION = 1;
export const GRADES = ['not-applicable', 'light', 'standard', 'release'];

const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
const isDate = (value) => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/u.test(value) && !Number.isNaN(Date.parse(value));
const isCommit = (value) => typeof value === 'string' && /^[0-9a-f]{7,40}$/u.test(value);
const isRuleId = (value) => typeof value === 'string' && /^[A-Z]+-\d{3}$/u.test(value);

// 반환: 문제 문자열 배열. 비어 있으면 스키마 통과.
export function validateStamp(stamp) {
    const problems = [];
    if (!isObject(stamp)) return ['스탬프 루트는 객체여야 합니다.'];
    if (stamp.schema_version !== STAMP_SCHEMA_VERSION)
        problems.push(`schema_version은 ${STAMP_SCHEMA_VERSION}이어야 합니다(현재 ${JSON.stringify(stamp.schema_version)}).`);
    if (typeof stamp.game !== 'string' || !stamp.game.trim()) problems.push('game(레포 이름)을 적어야 합니다.');
    if (!isCommit(stamp.reference_commit))
        problems.push('reference_commit은 기준이 된 bloom-reference 커밋 해시(7~40자 hex)여야 합니다.');
    if (stamp.template_reference_commit !== undefined && stamp.template_reference_commit !== null && !isCommit(stamp.template_reference_commit))
        problems.push('template_reference_commit은 템플릿을 복사한 시점의 bloom-reference 커밋 해시이거나 null이어야 합니다.');
    if (!Number.isInteger(stamp.bands_schema_version) || stamp.bands_schema_version <= 0)
        problems.push('bands_schema_version은 양의 정수여야 합니다.');
    if (!GRADES.includes(stamp.default_grade))
        problems.push(`default_grade는 ${GRADES.join('|')} 중 하나여야 합니다(현재 ${JSON.stringify(stamp.default_grade)}).`);
    if (!isDate(stamp.updated_at)) problems.push('updated_at은 YYYY-MM-DD 날짜여야 합니다.');
    if (stamp.rule_refs !== undefined) {
        if (!Array.isArray(stamp.rule_refs)) problems.push('rule_refs는 규칙 ID 배열이어야 합니다.');
        else
            for (const id of stamp.rule_refs)
                if (!isRuleId(id)) problems.push(`rule_refs의 ${JSON.stringify(id)}가 규칙 ID 형식이 아닙니다.`);
    }
    if (!Array.isArray(stamp.exceptions)) problems.push('exceptions 배열이 있어야 합니다(없으면 빈 배열).');
    else
        stamp.exceptions.forEach((exception, index) => {
            const label = `exceptions[${index}]`;
            if (!isObject(exception)) return problems.push(`${label}는 객체여야 합니다.`);
            if (!isRuleId(exception.rule_id)) problems.push(`${label}.rule_id가 규칙 ID 형식이 아닙니다.`);
            if (typeof exception.reason !== 'string' || !exception.reason.trim())
                problems.push(`${label}.reason(예외 이유)을 적어야 합니다.`);
            if (!isDate(exception.approved_at)) problems.push(`${label}.approved_at은 허용 날짜(YYYY-MM-DD)여야 합니다.`);
            // 만료 없는 예외는 영구 opt-out이 된다. 만료일과 재검토 조건 중 하나는 필수다.
            if (!isDate(exception.expires_at) && !(typeof exception.review_condition === 'string' && exception.review_condition.trim()))
                problems.push(`${label}에 expires_at(만료일)이나 review_condition(재검토 조건) 중 하나는 있어야 합니다.`);
            if (exception.expires_at !== undefined && exception.expires_at !== null && !isDate(exception.expires_at))
                problems.push(`${label}.expires_at은 YYYY-MM-DD 날짜여야 합니다.`);
        });
    // GameKit 태그는 gamekit.json이 단일 참조다(PM-015). 스탬프에 복제하면 두 곳이 갈라진다.
    if ('gamekit_tag' in stamp || 'gamekit_version' in stamp)
        problems.push('GameKit 버전을 스탬프에 복제하지 마세요. 단일 참조는 게임 레포의 gamekit.json입니다(PM-015).');
    return problems;
}
