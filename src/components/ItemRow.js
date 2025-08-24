import React from 'react';
import { View, TextInput, TouchableOpacity, Text } from 'react-native';

const row = { flexDirection:'row', alignItems:'center', gap:8, paddingHorizontal:16, marginBottom:8 };
const input = { flex:1, backgroundColor:'#111827', color:'white', borderWidth:1, borderColor:'#374151', borderRadius:10, paddingHorizontal:12, paddingVertical:10 };

export default function ItemRow({ item, onChange, onDelete }){
  return (
    <View style={row}>
      <TextInput placeholder="Item name" placeholderTextColor="#6b7280" style={[input,{flex:1.6}]} value={item.name} onChangeText={(t)=>onChange(item.id,{name:t})} />
      <TextInput keyboardType='numeric' placeholder="Qty" placeholderTextColor="#6b7280" style={[input,{flex:0.7}]} value={String(item.qty)} onChangeText={(t)=>onChange(item.id,{qty: t.replace(/[^0-9.]/g,'')})} />
      <TextInput keyboardType='numeric' placeholder="Price" placeholderTextColor="#6b7280" style={[input,{flex:1}]} value={String(item.price)} onChangeText={(t)=>onChange(item.id,{price: t.replace(/[^0-9.]/g,'')})} />
      <View style={{ width:90, alignItems:'center' }}>
        <Text style={{ color:'#9ca3af', fontSize:12 }}>Total</Text>
        <Text style={{ color:'white', fontWeight:'700' }}>{(Number(item.qty||0)*Number(item.price||0)).toFixed(2)}</Text>
      </View>
      <TouchableOpacity onPress={onDelete} style={{ backgroundColor:'#b91c1c', paddingVertical:10, paddingHorizontal:12, borderRadius:10 }}>
        <Text style={{ color:'white', fontWeight:'700' }}>Del</Text>
      </TouchableOpacity>
    </View>
  );
}