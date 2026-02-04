import React from 'react';
import { useWindowDimensions } from 'react-native';
import RenderHtml from 'react-native-render-html';

interface HtmlContentProps {
  content: string;
}

export function HtmlContent({ content }: HtmlContentProps) {
  const { width } = useWindowDimensions();
  
  // Basic styling to match the app theme
  const tagsStyles = {
    body: {
      color: '#374151', // text-gray-700
      fontSize: 16,
      lineHeight: 28,
    },
    p: {
      color: '#374151', // text-gray-700
      fontSize: 16,
      lineHeight: 28, // Increased for readability
      marginBottom: 16,
    },
    a: {
      color: '#e65100', // Primary orange
      textDecorationLine: 'none',
      fontWeight: 'bold',
    },
    strong: {
        fontWeight: 'bold',
        color: '#111827', // text-gray-900
    },
    h1: {
      fontSize: 24,
      fontWeight: 'bold',
      marginBottom: 12,
      color: '#111827',
    },
    h2: {
      fontSize: 20,
      fontWeight: 'bold',
      marginBottom: 12,
      color: '#111827',
    },
    ul: {
        marginBottom: 16,
    },
    li: {
        fontSize: 16,
        lineHeight: 28,
        color: '#374151',
    },
    img: {
       marginTop: 8,
       marginBottom: 8,
       borderRadius: 8,
    }
  };

  if (!content) return null;

  return (
    <RenderHtml
      contentWidth={width - 40} // Subtract standard padding (px-5 = 40px)
      source={{ html: content }}
      tagsStyles={tagsStyles as any}
      // Add system font stack to ensure text renders nicely
      systemFonts={['System', 'Inter', 'Roboto', 'Arial']} 
    />
  );
}
