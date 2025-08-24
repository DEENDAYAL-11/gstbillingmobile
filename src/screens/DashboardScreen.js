import React, { useMemo, useState } from 'react';
import { View, Text, TextInput, FlatList, SafeAreaView } from 'react-native';
import { useSelector } from 'react-redux';

const box = { backgroundColor:'#0b1220', borderColor:'#1f2937', borderWidth:1, borderRadius:14, padding:12 };

export default function DashboardScreen(){
  const invoices = useSelector((s)=>s.invoices);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const stats = useMemo(()=>{
    const from = fromDate ? new Date(fromDate) : null;
    const to = toDate ? new Date(toDate) : null;
    let total=0, sgst=0, cgst=0, pending=0;
    const overdue=[];
    const byClient = {};

    invoices.forEach(inv=>{
      const invDate = new Date(inv.date);
      if (from && invDate < from) return;
      if (to && invDate > to) return;
      total += Number(inv.totals?.grand||0);
      sgst += Number(inv.totals?.sgstAmt||0);
      cgst += Number(inv.totals?.cgstAmt||0);
      const due = Number(inv.totals?.due||0);
      if (due>0){
        pending += due;
        const key = inv.client?.name || 'Unknown';
        byClient[key] = (byClient[key]||0) + due;
        if (inv.dueDate && new Date(inv.dueDate) < new Date()) overdue.push(inv);
      }
    });
    return { total, sgst, cgst, pending, overdue, byClient };
  }, [invoices, fromDate, toDate]);

  const renderKV = (k,v)=>(
    <View style={{flexDirection:'row', justifyContent:'space-between', marginBottom:6}}>
      <Text style={{color:'#e5e7eb'}}>{k}</Text>
      <Text style={{color:'#fff', fontWeight:'700'}}>₹ {Number(v||0).toFixed(2)}</Text>
    </View>
  );

  const clientRows = Object.entries(stats.byClient).sort((a,b)=>b[1]-a[1]);

  return (
    <SafeAreaView style={{ flex:1, backgroundColor:'#0a0a0a'}}>
      <View style={{ padding:16 }}>
        <Text style={{ color:'#fff', fontSize:18, fontWeight:'700' }}>Dashboard</Text>
        <View style={{ flexDirection:'row', gap:10, marginTop:12 }}>
          <TextInput placeholder='From (YYYY-MM-DD)' placeholderTextColor="#6b7280" value={fromDate} onChangeText={setFromDate} style={{ flex:1, backgroundColor:'#111827', color:'#fff', borderWidth:1, borderColor:'#374151', borderRadius:10, paddingHorizontal:12, paddingVertical:10 }} />
          <TextInput placeholder='To (YYYY-MM-DD)' placeholderTextColor="#6b7280" value={toDate} onChangeText={setToDate} style={{ flex:1, backgroundColor:'#111827', color:'#fff', borderWidth:1, borderColor:'#374151', borderRadius:10, paddingHorizontal:12, paddingVertical:10 }} />
        </View>

        <View style={{ marginTop:12, gap:12 }}>
          <View style={box}>
            <Text style={{ color:'#9ca3af', marginBottom:6 }}>Totals (Filtered)</Text>
            {renderKV('Total Amount', stats.total)}
            {renderKV('Total SGST', stats.sgst)}
            {renderKV('Total CGST', stats.cgst)}
            {renderKV('Pending Amount', stats.pending)}
          </View>
          <View style={box}>
            <Text style={{ color:'#9ca3af', marginBottom:6 }}>Pending by Client</Text>
            {clientRows.length===0 ? <Text style={{color:'#6b7280'}}>No pending</Text> : clientRows.map(([name, amt]) => (
              <View key={name} style={{flexDirection:'row', justifyContent:'space-between', marginBottom:6}}>
                <Text style={{color:'#e5e7eb'}}>{name}</Text>
                <Text style={{color:'#fff', fontWeight:'700'}}>₹ {amt.toFixed(2)}</Text>
              </View>
            ))}
          </View>
          <View style={box}>
            <Text style={{ color:'#9ca3af', marginBottom:6 }}>Overdue Invoices</Text>
            {stats.overdue.length===0 ? <Text style={{color:'#6b7280'}}>None</Text> : (
              <FlatList data={stats.overdue} keyExtractor={(i)=>i.id} renderItem={({item})=> (
                <View style={{ borderBottomColor:'#1f2937', borderBottomWidth:1, paddingVertical:6 }}>
                  <Text style={{color:'#fff'}}>{item.invoiceNo} — {item.client?.name}</Text>
                  <Text style={{color:'#fca5a5'}}>Due ₹ {Number(item.totals?.due||0).toFixed(2)} • Due Date: {item.dueDate}</Text>
                </View>
              )} />
            )}
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}