import React from 'react';
import { ActivityIndicator } from 'react-native';
import styled from 'styled-components/native';
import { Ionicons } from '@expo/vector-icons';

const Button = styled.TouchableOpacity`
  min-height: 56px;
  border-radius: 14px;
  background-color: ${({ theme, $outline }) =>
    $outline ? 'transparent' : theme.colors.primary};
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.primary};
  flex-direction: row;
  justify-content: center;
  align-items: center;
  padding: 14px 20px;
  opacity: ${({ disabled }) => (disabled ? 0.6 : 1)};
`;

const ButtonText = styled.Text`
  color: ${({ theme, $outline }) =>
    $outline ? theme.colors.primary : theme.colors.white};
  font-size: 16px;
  font-weight: 600;
`;

export default function CustomButton({
  title,
  onPress,
  loading = false,
  disabled = false,
  outline = false,
  icon,
  style,
}) {
  const color = outline ? '#1C1917' : '#FFFFFF';

  return (
    <Button
      onPress={onPress}
      disabled={disabled || loading}
      $outline={outline}
      activeOpacity={0.8}
      style={style}
    >
      {loading ? (
        <ActivityIndicator color={color} />
      ) : (
        <>
          {icon && (
            <Ionicons
              name={icon}
              size={20}
              color={color}
              style={{ marginRight: 10 }}
            />
          )}

          <ButtonText $outline={outline}>
            {title}
          </ButtonText>
        </>
      )}
    </Button>
  );
}