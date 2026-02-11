import { View, Text } from 'react-native'
import React from 'react'
import COLORS from '../colors';

export default function LargeBoldText({text,style}) {
  return (<Text style={[{fontSize:28,fontWeight:"bold",textAlign:'center',fontFamily: 'Gobold-Bold-Italic',fontStyle:'italic',color:COLORS.sand,textTransform:'uppercase'},style]} >{text}</Text>);
}