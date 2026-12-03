// Labels are deliberately coarse. Map positions are diagram coordinates.
const branches = ['Outbound crossing','North Wales stay','London arrival','Birthday in London','Photo day','Homeward crossing'];
const groups = [
 [
 ['Connecticut → JFK','4 Nov · EST','Ground transfer mode and time unknown'],
 ['JFK → Heathrow','4–5 Nov · 21:05 EST → 09:30 GMT','Overnight flight booked. Actual times unknown'],
 ['Heathrow → North Wales','5 Nov · GMT','Transfer route, mode and time unknown']
 ],
 [
 ['Cottage arrival','5 Nov · after 15:00 GMT','Seven nights booked in the Llanfynydd area'],
 ['Regional days','6–11 Nov · flexible','Individual outings unknown'],
 ...['Eryri','Conwy','Betws-y-Coed','Llangollen'].map(name=>[name,'Undated · optional','Regional candidate, visit unknown','candidate']),
 ['Cottage checkout','12 Nov · by 11:00 GMT','Booked checkout window']
 ],
 [
 ['North Wales → London','12 Nov · daytime GMT','Relocation supported by London presence. Mode and route unknown'],
 ['Hanger Lane base','12 Nov · from 15:00 GMT','Three nights booked. Presence reported','reported'],
 ['Nearby dinner','12 Nov · evening GMT','Walkable dinner planned. Venue unknown'],
 ['Middle Eastern dinner','12 Nov · candidate','Alternative dining plan. Actual choice unknown','alternative'],
 ['Asian dinner','12 Nov · candidate','Alternative dining plan. Actual choice unknown','alternative']
 ],
 [
 ['Leave Hanger Lane','13 Nov · 11:00 GMT','Planned departure'],
 ['FRAMELESS','11:45–12:45 GMT plan','Visit reported. Exact timing unknown','reported'],
 ['Gunroom visit','13:15–13:45 GMT plan','Visit and conversation reported','reported'],
 ['VR arcade','15:00–16:00 GMT plan','Experience reported. Sandbox VR venue and timing inferred','reported'],
 ['Tabletop Korean BBQ','17:30–18:45 GMT plan','Selected meal. Actual dining unknown'],
 ['Covent Garden','19:00–19:35 GMT plan','Visit reported. Exact time unknown','reported'],
 ['Return to base','13 Nov · before 21:00 GMT','Planned deadline']
 ],
 [
 ['Leave Hanger Lane','14 Nov · GMT','Planned departure'],
 ['Tower Bridge','Pinned','Priority photo stop. Visit unknown','pinned'],
 ['Shad Thames','Optional','Possible photo stop. Visit unknown','optional'],
 ['St Dunstan in the East','Pinned','Priority photo stop. Visit unknown','pinned'],
 ['Barbican Estate','Preferred','Architecture stop accepted. Visit unknown'],
 ['Early dinner','Flexible','Meal requested. Restaurant unknown'],
 ['Return to Hanger Lane','14 Nov · by 17:00 GMT','Fixed return target. Actual return unknown']
 ],
 [
 ['Base → Heathrow','15 Nov · early GMT','Transfer details unknown. Noon checkout leaves only 20 minutes before flight'],
 ['Heathrow → JFK','12:20 GMT → 15:41 EST','Flight booked. Actual times unknown'],
 ['JFK → Connecticut','15 Nov · EST','Final transfer details unknown']
 ]
];
const records = groups.flatMap((rows,branch)=>rows.map(([name,window,evidence,kind='planned'],i)=>({id:branch+'-'+i,branch,name,window,evidence,kind})));
export {records, branches};
