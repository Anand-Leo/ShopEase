import React, { useState } from 'react';
import styled from 'styled-components/native';
import { Ionicons } from '@expo/vector-icons';

const Container = styled.View`
  margin-bottom: 18px;
`;

const Label = styled.Text`
  font-size: 14px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 8px;
`;

const InputWrapper = styled.View`
  flex-direction: row;
  align-items: center;
  min-height: 56px;
  padding: 0px 16px;
  border-width: 1px;
  border-radius: 14px;
  border-color: ${({ theme, $focused, $error }) =>
    $error
      ? theme.colors.error
      : $focused
      ? theme.colors.secondary
      : theme.colors.border};
  background-color: ${({ theme }) => theme.colors.surface};
`;

const Input = styled.TextInput`
  flex: 1;
  min-height: 54px;
  font-size: 15px;
  color: ${({ theme }) => theme.colors.text};
`;

const ErrorText = styled.Text`
  color: ${({ theme }) => theme.colors.error};
  font-size: 12px;
  margin-top: 6px;
`;

const IconButton = styled.TouchableOpacity`
  padding: 5px;
`;

export default function CustomInput({
  label,
  icon,
  error,
  secureTextEntry = false,
  ...props
}) {
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);

  return (
    <Container>
      {label && <Label>{label}</Label>}

      <InputWrapper
        $focused={focused}
        $error={!!error}
      >
        {icon && (
          <Ionicons
            name={icon}
            size={20}
            color="#78716C"
            style={{ marginRight: 12 }}
          />
        )}

        <Input
          {...props}
          placeholderTextColor="#A8A29E"
          secureTextEntry={secureTextEntry && !visible}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />

        {secureTextEntry && (
          <IconButton
            onPress={() => setVisible(!visible)}
          >
            <Ionicons
              name={visible ? 'eye-off-outline' : 'eye-outline'}
              size={21}
              color="#78716C"
            />
          </IconButton>
        )}
      </InputWrapper>

      {!!error && <ErrorText>{error}</ErrorText>}
    </Container>
  );
}