import React, { useMemo, useState } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, Alert, SafeAreaView } from 'react-native';
import { useSelector } from 'react-redux';
import RNHTMLtoPDF from 'react-native-html-to-pdf';
import RNPrint from 'react-native-print';
import { buildInvoiceHTML } from '../pdf/pdfTemplate';

export default function HistoryScreen(){
  const invoices = useSelector((s)=>s.invoices);
  const [q, setQ] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const filtered = useMemo(()=>{
    const from = fromDate ? new Date(fromDate) : null;
    const to = toDate ? new Date(toDate) : null;
    return invoices.filter(inv=>{
      if (q && !(inv.client?.name||'').toLowerCase().includes(q.toLowerCase()) && !(inv.invoiceNo||'').toLowerCase().includes(q.toLowerCase())) return false;
      const d = new Date(inv.date);
      if (from && d < from) return false;
      if (to && d > to) return false;
      return true;
    }).sort((a,b)=> new Date(b.date) - new Date(a.date));
  }, [invoices, q, fromDate, toDate]);

  const printInvoice = async(inv)=>{
    try{
      const pdf = await RNHTMLtoPDF.convert({ html: buildInvoiceHTML(inv), fileName: inv.invoiceNo, directory: 'Documents' });
      await RNPrint.print({ filePath: pdf.filePath });
    }catch(e){ Alert.alert('Print error', e?.message || 'Failed'); }
  };

  return (
    <SafeAreaView style={{ flex:1, backgroundColor:'#0a0a0a'}}>
      <View style={{ padding:16 }}>
        <Text style={{ color:'#fff', fontSize:18, fontWeight:'700' }}>History</Text>
        <View style={{ flexDirection:'row', gap:10, marginTop:12 }}>
          <TextInput placeholder='Search client or invoice no' placeholderTextColor="#6b7280" value={q} onChangeText={setQ} style={{ flex:1, backgroundColor:'#111827', color:'#fff', borderWidth:1, borderColor:'#374151', borderRadius:10, paddingHorizontal:12, paddingVertical:10 }} />
        </View>
        <View style={{ flexDirection:'row', gap:10, marginTop:8 }}>
          <TextInput placeholder='From (YYYY-MM-DD)' placeholderTextColor="#6b7280" value={fromDate} onChangeText={setFromDate} style={{ flex:1, backgroundColor:'#111827', color:'#fff', borderWidth:1, borderColor:'#374151', borderRadius:10, paddingHorizontal:12, paddingVertical:10 }} />
          <TextInput placeholder='To (YYYY-MM-DD)' placeholderTextColor="#6b7280" value={toDate} onChangeText={setToDate} style={{ flex:1, backgroundColor:'#111827', color:'#fff', borderWidth:1, borderColor:'#374151', borderRadius:10, paddingHorizontal:12, paddingVertical:10 }} />
        </View>

        <FlatList
          style={{ marginTop:12 }}
          data={filtered}
          keyExtractor={(i)=>i.id}
          renderItem={({item})=> (
            <View style={{ backgroundColor:'#0b1220', borderColor:'#1f2937', borderWidth:1, borderRadius:14, padding:12, marginBottom:10 }}>
              <Text style={{ color:'#fff', fontWeight:'700' }}>{item.invoiceNo} • {item.client?.name}</Text>
              <Text style={{ color:'#9ca3af' }}>Date: {item.date} • Total: ₹ {Number(item.totals?.grand||0).toFixed(2)} • Paid: ₹ {Number(item.totals?.paid||0).toFixed(2)} • Due: ₹ {Number(item.totals?.due||0).toFixed(2)}</Text>
              {item.dueDate ? <Text style={{ color: new Date(item.dueDate) < new Date() && Number(item.totals?.due||0)>0 ? '#fca5a5':'#9ca3af' }}>Due Date: {item.dueDate}</Text> : null}
              <View style={{ flexDirection:'row', gap:10, marginTop:10 }}>
                <TouchableOpacity onPress={()=>printInvoice(item)} style={{ backgroundColor:'#2563eb', paddingVertical:10, paddingHorizontal:14, borderRadius:10 }}>
                  <Text style={{ color:'#fff', fontWeight:'700' }}>Print</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      </View>
    </SafeAreaView>
  );
}