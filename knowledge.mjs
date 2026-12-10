export const knowledge = [
 {id:'shipping',title:'Shipping',text:'Standard delivery takes 3–5 business days domestically. Orders above Rp500,000 qualify for free shipping.'},
 {id:'returns',title:'Returns',text:'Unused items may be returned within 14 days of delivery with original packaging. Contact support first.'},
 {id:'refunds',title:'Refunds',text:'Approved refunds are processed in 5–10 business days to the original payment method.'},
 {id:'tracking',title:'Order tracking',text:'Tracking is available through the shipping confirmation email. For a missing tracking link, contact support.'},
 {id:'contact',title:'Human support',text:'Demo support hours are Monday–Friday, 09:00–17:00 WIB. A real support channel is not connected.'}
];
export function retrieve(question) {
 const words=question.toLowerCase().match(/[a-z]{3,}/g)||[];
 const aliases={kirim:'shipping',pengiriman:'shipping',retur:'returns',pengembalian:'returns',refund:'refunds',lacak:'tracking',resi:'tracking',kontak:'contact'};
 return knowledge.map(k=>({...k,score:words.filter(w=>aliases[w]===k.id || (k.title+' '+k.text).toLowerCase().includes(w)).length})).filter(k=>k.score>0).sort((a,b)=>b.score-a.score).slice(0,3);
}