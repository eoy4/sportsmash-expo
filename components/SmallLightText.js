import { View, Text } from 'react-native'
import React from 'react'
import COLORS from '../colors'

export default function SmallLightText({text,style}) {
  return (<Text style={[{fontSize:12,color:COLORS.grey},style]}>{text}</Text>
  )
}