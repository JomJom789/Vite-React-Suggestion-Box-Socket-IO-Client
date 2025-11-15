
import { 
  createSuggestionMock, 
  deleteSuggestionMock, 
  getSuggestions, 
  getSuggestionById, 
  likeSuggestionMock, 
  updateSuggestionMock 
} from "./mockData";
import { Server } from "socket.io";

// Setup mock API endpoints
export const setupMockServer = () => {
  // Create a mock Socket.IO server
  const mockSocketServer = {
    clients: [],
    on: function(event, callback) {
      console.log(`Mock socket server registered handler for: ${event}`);
    },
    emit: function(event, data) {
      console.log(`Mock socket server emitted ${event}:`, data);
      this.clients.forEach(client => {
        if (client._events && client._events[event]) {
          client._events[event](data);
        }
      });
    }
  };

  // Mock Socket.IO client
  class MockSocketClient extends EventTarget {
    id = Math.random().toString(36).substring(2, 10);
    _events = {};
    connected = true;
    
    constructor() {
      super();
      mockSocketServer.clients.push(this);
      setTimeout(() => {
        if (this._events.connect) {
          this._events.connect();
        }
      }, 50);
    }
    
    on(event, callback) {
      this._events[event] = callback;
      return this;
    }
    
    off(event) {
      delete this._events[event];
      return this;
    }
    
    emit(event, data) {
      console.log(`Client emitted ${event}:`, data);
      return this;
    }
    
    disconnect() {
      this.connected = false;
      mockSocketServer.clients = mockSocketServer.clients.filter(c => c.id !== this.id);
      console.log("Socket client disconnected");
    }
  }

  // Override io for our API
  // @ts-ignore
  window.io = function(url) {
    console.log(`Creating mock socket.io connection to: ${url}`);
    return new MockSocketClient();
  };

  // Override fetch for our API endpoints
  const originalFetch = window.fetch;
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input.url;
    
    // Add delay to simulate network
    await new Promise(resolve => setTimeout(resolve, 500));
    
    if (url.startsWith('http://localhost:5000/api/suggestions')) {
      // GET all suggestions
      if (init?.method === undefined || init.method === 'GET') {
        return new Response(JSON.stringify(getSuggestions()), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        });
      }
      
      // POST create new suggestion
      if (init?.method === 'POST') {
        const formData = init.body as FormData;
        const text = formData.get('text') as string;
        const image = formData.get('image') as File;
        
        const newSuggestion = createSuggestionMock(text, image);
        mockSocketServer.emit('suggestion_updated', newSuggestion);
        
        return new Response(JSON.stringify(newSuggestion), {
          status: 201,
          headers: { 'Content-Type': 'application/json' }
        });
      }
    }
    
    // Suggestion by ID operations
    if (url.match(/http:\/\/localhost:5000\/api\/suggestions\/\w+$/)) {
      const id = url.split('/').pop() as string;
      
      // DELETE suggestion
      if (init?.method === 'DELETE') {
        const success = deleteSuggestionMock(id);
        if (success) {
          mockSocketServer.emit('suggestion_updated', { id, deleted: true });
          return new Response(null, { status: 204 });
        }
        return new Response(JSON.stringify({ message: 'Suggestion not found' }), {
          status: 404,
          headers: { 'Content-Type': 'application/json' }
        });
      }
      
      // PUT update suggestion
      if (init?.method === 'PUT') {
        const formData = init.body as FormData;
        const text = formData.get('text') as string;
        const image = formData.get('image') as File;
        
        const updatedSuggestion = updateSuggestionMock(id, text, image);
        if (updatedSuggestion) {
          mockSocketServer.emit('suggestion_updated', updatedSuggestion);
          return new Response(JSON.stringify(updatedSuggestion), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
          });
        }
        return new Response(JSON.stringify({ message: 'Suggestion not found' }), {
          status: 404,
          headers: { 'Content-Type': 'application/json' }
        });
      }
    }
    
    // Like suggestion
    if (url.match(/http:\/\/localhost:5000\/api\/suggestions\/\w+\/like$/)) {
      if (init?.method === 'POST') {
        const id = url.split('/').slice(-2)[0];
        const updatedSuggestion = likeSuggestionMock(id);
        
        if (updatedSuggestion) {
          mockSocketServer.emit('suggestion_updated', updatedSuggestion);
          return new Response(JSON.stringify(updatedSuggestion), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
          });
        }
        return new Response(JSON.stringify({ message: 'Suggestion not found' }), {
          status: 404,
          headers: { 'Content-Type': 'application/json' }
        });
      }
    }
    
    // Pass through any other requests
    return originalFetch(input, init);
  };
  
  console.log("Mock server and Socket.IO initialized");
};
