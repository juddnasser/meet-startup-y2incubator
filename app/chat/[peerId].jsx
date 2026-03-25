import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  ImageBackground,
} from 'react-native';
import Header from '../header';
import { useChat } from '../../backend/chats/useChat';

// ── Auto-reply pool (temp chatter) ───────────────────────────────────────────
const AUTO_REPLIES = [
  'Thanks for reaching out. How can I help you today?',
  'I understand. Tell me a bit more about your situation.',
  'That sounds like a real challenge. Have you spoken to anyone else about this?',
  'I appreciate you sharing that with me. You are not alone in this.',
  'What kind of support are you looking for right now?',
  'That is a great first step — just starting the conversation matters.',
  'I am here to listen. Take your time.',
  'It sounds like you have been carrying a lot. How long has this been on your mind?',
];

let _replyIndex = 0;
function nextReply() {
  const reply = AUTO_REPLIES[_replyIndex % AUTO_REPLIES.length];
  _replyIndex += 1;
  return reply;
}

// ── Transport ─────────────────────────────────────────────────────────────────
// Keeps one inbound handler per peerId. When send() is called the temp chatter
// replies automatically after a short delay using the Appwrite row shape that
// useChat / loadInboundMessage expects.
const _handlers = {};

const transport = {
  async send(peerId, message) {
    setTimeout(() => {
      const handler = _handlers[peerId];
      if (!handler) return;
      handler({
        sender_id: peerId,
        sent_id: String(Date.now()),
        content: nextReply(),
        $createdAt: new Date().toISOString(),
      });
    }, 1200);
  },
  onMessage(peerId, handler) {
    _handlers[peerId] = handler;
    return () => { delete _handlers[peerId]; };
  },
};

export default function ChatPage() {
  const params = useLocalSearchParams();
  const peerId = typeof params.peerId === 'string' ? params.peerId : 'unknown';
  const peerName = typeof params.name === 'string' ? params.name : 'Chat';

  const [input, setInput] = useState('');
  const mode = 0;
  const isDark = mode === 0;

  const {
    messages,
    loading,
    hasOlderMessages,
    sendMessage,
    loadOlderMessages,
  } = useChat(peerId, 'me', transport);

  async function handleSend() {
    const text = input.trim();
    if (!text) return;

    try {
      await sendMessage(text);
      setInput('');
    } catch (error) {
      console.log(error);
    }
  }

  return (
    <View style={{ flex: 1 }}>
      <ImageBackground
        source={{
          uri: isDark
            ? 'https://static.vecteezy.com/system/resources/thumbnails/007/278/150/small_2x/dark-background-abstract-with-light-effect-vector.jpg'
            : 'https://images.ctfassets.net/nnkxuzam4k38/5uWJWkeNbfKj1xCb0QYw4W/5f98c1cf50300f106e1027609733e4cb/white-triangle.jpg',
        }}
        style={styles.background}
      >
        <View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: isDark
              ? 'rgba(35,31,32,0.5)'
              : 'rgba(255,255,255,0.4)',
          }}
        />

        <Header mode={mode} />

        <View style={styles.page}>
          <View
            style={{
              flex: 1,
              borderRadius: 22,
              borderWidth: 1,
              overflow: 'hidden',
              backgroundColor: isDark ? 'rgba(32,44,89,0.92)' : '#ffffff',
              borderColor: '#3D8FB3',
            }}
          >
            <View
              style={{
                paddingHorizontal: 18,
                paddingVertical: 16,
                borderBottomWidth: 1,
                borderBottomColor: '#3D8FB3',
              }}
            >
              <Text
                style={{
                  fontSize: 22,
                  fontWeight: '700',
                  color: isDark ? '#F4FAFF' : '#202C59',
                }}
              >
                {peerName}
              </Text>

              <Text
                style={{
                  fontSize: 13,
                  marginTop: 4,
                  color: isDark ? '#DEFFFE' : '#3D8FB3',
                }}
              >
                Support chat
              </Text>
            </View>

            <ScrollView contentContainerStyle={styles.messagesArea}>
              {hasOlderMessages ? (
                <Pressable
                  onPress={loadOlderMessages}
                  style={{
                    alignSelf: 'center',
                    paddingHorizontal: 14,
                    paddingVertical: 10,
                    borderRadius: 14,
                    borderWidth: 1,
                    borderColor: '#3D8FB3',
                    backgroundColor: isDark ? '#231F20' : '#FFFFFF',
                    marginBottom: 16,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: '600',
                      color: isDark ? '#F4FAFF' : '#202C59',
                    }}
                  >
                    Load older messages
                  </Text>
                </Pressable>
              ) : null}

              {loading ? (
                <Text
                  style={{
                    textAlign: 'center',
                    marginTop: 30,
                    color: isDark ? '#DEFFFE' : '#202C59',
                  }}
                >
                  Loading chat...
                </Text>
              ) : null}

              {!loading && messages.length === 0 ? (
                <Text
                  style={{
                    textAlign: 'center',
                    marginTop: 30,
                    color: isDark ? '#DEFFFE' : '#202C59',
                  }}
                >
                  No messages yet. Start the conversation.
                </Text>
              ) : null}

              {!loading &&
                messages.map((msg) => (
                  <View
                    key={msg.id}
                    style={[
                      styles.bubble,
                      {
                        alignSelf:
                          msg.direction === 'sent' ? 'flex-end' : 'flex-start',
                        backgroundColor:
                          msg.direction === 'sent'
                            ? '#3D8FB3'
                            : isDark
                              ? '#231F20'
                              : '#F4FAFF',
                        borderColor:
                          msg.direction === 'sent' ? '#FC9E4F' : '#3D8FB3',
                      },
                    ]}
                  >
                    <Text
                      style={{
                        fontSize: 16,
                        lineHeight: 22,
                        color: msg.direction === 'sent'
                          ? '#F4FAFF'
                          : isDark
                            ? '#F4FAFF'
                            : '#202C59',
                      }}
                    >
                      {msg.content}
                    </Text>

                    {msg.edited ? (
                      <Text
                        style={{
                          fontSize: 11,
                          marginTop: 6,
                          color: msg.direction === 'sent'
                            ? '#F4FAFF'
                            : isDark
                              ? '#DEFFFE'
                              : '#202C59',
                        }}
                      >
                        edited
                      </Text>
                    ) : null}
                  </View>
                ))}
            </ScrollView>

            <View
              style={{
                flexDirection: 'row',
                padding: 14,
                borderTopWidth: 1,
                borderTopColor: '#3D8FB3',
                backgroundColor: isDark ? 'rgba(35,31,32,0.2)' : 'rgba(244,250,255,0.55)',
              }}
            >
              <TextInput
                value={input}
                onChangeText={setInput}
                onSubmitEditing={handleSend}
                placeholder="Write a message"
                placeholderTextColor={isDark ? '#8FA3B7' : '#6A7C8F'}
                style={{
                  flex: 1,
                  borderWidth: 1,
                  borderRadius: 14,
                  paddingHorizontal: 14,
                  paddingVertical: 12,
                  fontSize: 16,
                  marginRight: 10,
                  color: isDark ? '#F4FAFF' : '#202C59',
                  backgroundColor: isDark ? '#231F20' : '#FFFFFF',
                  borderColor: '#3D8FB3',
                }}
              />

              <Pressable
                onPress={handleSend}
                style={({ pressed }) => [
                  {
                    borderRadius: 14,
                    paddingHorizontal: 18,
                    justifyContent: 'center',
                    backgroundColor: '#FC9E4F',
                    opacity: pressed ? 0.92 : 1,
                  },
                ]}
              >
                <Text
                  style={{
                    fontSize: 15,
                    fontWeight: '700',
                    color: '#202C59',
                  }}
                >
                  Send
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
  },

  page: {
    flex: 1,
    paddingTop: 110,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },

  messagesArea: {
    padding: 16,
  },

  bubble: {
    maxWidth: '78%',
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 12,
  },
});
