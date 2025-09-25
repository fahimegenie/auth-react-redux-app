import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { postService } from '../../api/apiServices';
import { showErrorNotification } from '../../api/errorHandler';

// Async thunks
export const fetchPosts = createAsyncThunk(
  'posts/fetchPosts',
  async (_, { rejectWithValue }) => {
    const response = await postService.getPosts();
    
    if (response.success) {
      return response.data;
    } else {
      showErrorNotification(response.error);
      return rejectWithValue(response.error);
    }
  }
);

export const createPost = createAsyncThunk(
  'posts/createPost',
  async (postData, { rejectWithValue }) => {
    const response = await postService.createPost(postData);
    
    if (response.success) {
      showErrorNotification('Post created successfully!');
      return response.data;
    } else {
      showErrorNotification(response.error);
      return rejectWithValue(response.error);
    }
  }
);

const initialState = {
  posts: [],
  currentPost: null,
  isLoading: false,
  error: null,
};

const postSlice = createSlice({
  name: 'posts',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCurrentPost: (state, action) => {
      state.currentPost = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch posts
      .addCase(fetchPosts.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchPosts.fulfilled, (state, action) => {
        state.isLoading = false;
        state.posts = action.payload;
        state.error = null;
      })
      .addCase(fetchPosts.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Create post
      .addCase(createPost.fulfilled, (state, action) => {
        state.posts.unshift(action.payload);
      });
  },
});

export const { clearError, setCurrentPost } = postSlice.actions;
export default postSlice.reducer;