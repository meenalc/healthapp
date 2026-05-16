import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Button, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import LlamaManager from '../src/services/llamaManager';

export default function ChatScreen() {
  const [messages, setMessages] = useState<Array<{ role: string; content: string }>>([]);
  const [inputText, setInputText] = useState('');
  const [isModelLoading, setIsModelLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);

  useEffect(() => {
    const loadModel = async () => {
      try {
        await LlamaManager.loadModel((progress) => {
          setLoadingProgress(progress);
        });
        setIsModelLoading(false);
      } catch (error) {
        console.error('Error loading model:', error);
      }
    };
    loadModel();
  }, []);

  const handleSend = async () => {
    if (!inputText.trim()) return;

    const userMessage = { role: 'user', content: inputText };
    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    setIsGenerating(true);

    try {
      const context = LlamaManager.getContext();

      const prompt = `You are a helpful AI meal planning assistant.\nUser: ${userMessage.content}\nAssistant: `;

      setMessages((prev) => [...prev, { role: 'assistant', content: '' }]);

      await context.completion(
        {
          prompt,
          n_predict: 200,
          temperature: 0.7,
        },
        (result) => {
          setMessages((prev) => {
            const newMessages = [...prev];
            const lastMessage = newMessages[newMessages.length - 1];
            if (lastMessage.role === 'assistant') {
              lastMessage.content += result.token;
            }
            return newMessages;
          });
        }
      );
    } catch (error) {
      console.error('Generation error:', error);
      setMessages((prev) => [...prev, { role: 'assistant', content: 'Error generating response.' }]);
    } finally {
      setIsGenerating(false);
    }
  };

  if (isModelLoading) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.title}>Loading Model...</Text>
        {LlamaManager.isDownloading && (
          <Text>Downloading: {(loadingProgress * 100).toFixed(1)}%</Text>
        )}
        <ActivityIndicator size="large" style={{ marginTop: 20 }} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.chatArea} contentContainerStyle={{ padding: 10 }}>
        {messages.map((msg, index) => (
          <View key={index} style={[styles.messageBubble, msg.role === 'user' ? styles.userBubble : styles.assistantBubble]}>
            <Text style={styles.messageText}>{msg.content}</Text>
          </View>
        ))}
      </ScrollView>
      <View style={styles.inputArea}>
        <TextInput
          style={styles.input}
          value={inputText}
          onChangeText={setInputText}
          placeholder="Ask me anything..."
          editable={!isGenerating}
        />
        <Button title="Send" onPress={handleSend} disabled={isGenerating || !inputText.trim()} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 20, fontWeight: 'bold' },
  chatArea: { flex: 1 },
  messageBubble: { padding: 10, borderRadius: 8, marginVertical: 4, maxWidth: '80%' },
  userBubble: { backgroundColor: '#dcf8c6', alignSelf: 'flex-end' },
  assistantBubble: { backgroundColor: '#fff', alignSelf: 'flex-start', borderWidth: 1, borderColor: '#ddd' },
  messageText: { fontSize: 16 },
  inputArea: { flexDirection: 'row', padding: 10, backgroundColor: '#fff', borderTopWidth: 1, borderColor: '#ddd' },
  input: { flex: 1, borderWidth: 1, borderColor: '#ccc', borderRadius: 8, paddingHorizontal: 12, marginRight: 10 },
});
