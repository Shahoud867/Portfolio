// Builds the script text. Names are checked first, so nothing typed in the form can become code or SQL.
export const RULES={project:[/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/,'The project ID has small letters, numbers and dashes, for example my-shop-123456.'],
table:[/^(?:[a-z][a-z0-9-]{4,28}[a-z0-9]\.)?[A-Za-z0-9_]{1,300}\.[A-Za-z0-9_-]{1,300}$/,'Write the table as dataset.table or project.dataset.table.'],
dateColumn:[/^[A-Za-z_][A-Za-z0-9_]{0,299}$/,'A column name has only letters, numbers and _.'],costColumn:[/^[A-Za-z_][A-Za-z0-9_]{0,299}$/,'A column name has only letters, numbers and _.'],
campaignColumn:[/^(?:[A-Za-z_][A-Za-z0-9_]{0,299})?$/,'A column name has only letters, numbers and _. Leave it empty if there is none.'],
email:[/^[^\s@"'<>,;\\]{1,64}@[A-Za-z0-9.-]{1,200}\.[A-Za-z]{2,24}$/,'Write one email address.'],
allowedDifferencePercent:[/^\d{1,2}(\.\d{1,2})?$/,'Write a number, for example 0.5.'],newestDaysToSkip:[/^\d{1,2}$/,'Write a whole number, for example 2.'],daysToCheck:[/^([7-9]|[1-8]\d|90)$/,'Write a number from 7 to 90.']};
export function check(v){const bad={};for(const k in RULES)if(!RULES[k][0].test(String(v[k]??'').trim()))bad[k]=RULES[k][1];return bad}
export function build(tpl,v){const bad=check(v);if(Object.keys(bad).length)throw Error(Object.values(bad)[0]);const t=k=>String(v[k]??'').trim();
 const c={project:t('project'),table:t('table').split('.').length===3?t('table'):t('project')+'.'+t('table'),dateColumn:t('dateColumn'),costColumn:t('costColumn'),costDivideBy:v.micros?1000000:1,campaignColumn:t('campaignColumn'),campaignIsId:!!v.campaignIsId,email:t('email'),allowedDifferencePercent:+t('allowedDifferencePercent'),newestDaysToSkip:+t('newestDaysToSkip'),daysToCheck:+t('daysToCheck'),mondayMail:!!v.mondayMail};
 return tpl.replace('@CONFIG',()=>JSON.stringify(c,null,2))}
