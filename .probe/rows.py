import csv
p='static/csv/resources.csv';R=list(csv.reader(open(p)));h=[x.strip().lower().replace('_',' ') for x in R[0]]
T=[('12/22/2026','How I see every AI model','@layton_gott','tweet','https://x.com/layton_gott/status/2130046859825803717','How I see every AI model pic.twitter.com/pbxW0S6cIk'),
('12/22/2026','we taught sand to think','@bunniemoder','tweet','https://x.com/bunniemoder/status/2125514104559239413','we taught sand to think pic.twitter.com/WurcfCW6d5'),
('12/22/2026','I asked GPT 6.2 Astra to write raw embeddings','@jxmnop','tweet','https://x.com/jxmnop/status/2129696948122943677','I asked GPT 6.2 Astra to write raw embeddings from scratch. It hand-wrote vectors that outperformed prior state-of-the-art embedding models (including my own!). pic.twitter.com/rdCmP0n29J'),
('12/22/2026','me to Claude for the next 10 days','@lochan_twt','tweet','https://x.com/lochan_twt/status/2135243888336220518','me to Claude for the next 10 days : pic.twitter.com/8bu8uTKRWX'),
('12/22/2026','Sharing our current approach to aligning Claude','','article','https://www.anthropic.com/research/aligning-claude','')]
for t in T:
    d=dict(zip(['date added','name','author','type','link','notes'],t));d['export id']='lec-learning';d['id']=t[4];R.append([{**d,'id':d['id']}.get(k,'') for k in h])
csv.writer(open(p,'w')).writerows(R)
