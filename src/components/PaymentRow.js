import React from 'react';
import { View, TextInput, TouchableOpacity, Text } from 'react-native';

const row = { flexDirection:'row', alignItems:'center', gap:8, paddingHorizontal:16, marginBottom:8 };
const input = { flex:1, backgroundColor:'#111827', color:'white', borderWidth:1, borderColor:'#374151', borderRadius:10, paddingHorizontal:12, paddingVertical:10 };

export default function PaymentRow({ payment, onChange, onDelete }){
  return (
    <View style={row}>
      <TextInput keyboardType='numeric' placeholder="Amount" placeholderTextColor="#6b7280" style={[input,{flex:1}]} value={String(payment.amount)} onChangeText={(t)=>onChange(payment.id,{amount: t.replace(/[^0-9.]/g,'')})} />
      <TextInput placeholder="Note / Method" placeholderTextColor="#6b7280" style={[input,{flex:1.2}]} value={payment.note} onChangeText={(t)=>onChange(payment.id,{note:t})} />
      <TextInput placeholder="Date (YYYY-MM-DD)" placeholderTextColor="#6b7280" style={[input,{flex:1.1}]} value={payment.date} onChangeText={(t)=>onChange(payment.id,{date:t})} />
      <TouchableOpacity onPress={onDelete} style={{ backgroundColor:'#b91c1c', paddingVertical:10, paddingHorizontal:12, borderRadius:10 }}>
        <Text style={{ color:'white', fontWeight:'700' }}>Del</Text>
      </TouchableOpacity>
    </View>
  );
}