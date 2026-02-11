import React from 'react';
import {View, Text, TextInput, StyleSheet} from 'react-native';
import COLORS from '../colors';
import Ionicons from '@expo/vector-icons/Ionicons';
const Input = ({
  label,
  iconName,
  error,
  password,
  onFocus = () => {},
  ...props
}) => {
  const [hidePassword, setHidePassword] = React.useState(password);
  const [isFocused, setIsFocused] = React.useState(false);
  return (
    <View style={{marginBottom: 10}}>
      <View
        style={[
          style.inputContainer,
          {
            backgroundColor:'transparent',
            borderColor: error
              ? COLORS.red
              : isFocused
              ? COLORS.sand
              : COLORS.light,
            alignItems: 'center',
          },
        ]}>
        <Ionicons 
          name={iconName}
          style={{color: error?COLORS.red:COLORS.sand, fontSize: 22, marginRight: 10}}
        />
        <TextInput
          autoCapitalize='none'
          autoCorrect={false}
          onFocus={() => {
            onFocus();
            setIsFocused(true);
          }}
          onBlur={() => setIsFocused(false)}
          secureTextEntry={hidePassword}
          style={{color: COLORS.sand, flex: 1,fontSize:12}}
          {...props}
          placeholderTextColor={error?COLORS.red:COLORS.sand} 
        />
        {password && (
          <Ionicons 
            onPress={() => setHidePassword(!hidePassword)}
            name={hidePassword ? 'eye-off-outline' : 'eye-outline'}
            style={{color: COLORS.sand, fontSize: 22}}
          />
        )}
      </View>
      {error && (
        <Text style={{marginTop: 7, marginLeft:10, color: COLORS.red, fontSize: 12}}>
          *{error}
        </Text>
      )}
    </View>
  );
};

const style = StyleSheet.create({
  label: {
    marginVertical: 5,
    fontSize: 14,
    color: COLORS.grey,
  },
  inputContainer: {
    height: 55,
    flexDirection: 'row',
    paddingHorizontal: 15,
    borderWidth: 0.5,
    borderRadius:22
  },
});

export default Input;