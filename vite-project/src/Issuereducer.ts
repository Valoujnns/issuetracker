export interface Issue {
  id: number;
  title: string;
  description: string;
  status: "OPEN" | "IN_PROGRESS" | "DONE";
  priority: "LOW" | "MEDIUM" | "HIGH";
}

export interface State {
  issues: Issue[];
  loading: boolean;
  error: string | undefined;
}

export type Action =
  | { type: 'FETCH_START' }
  | { type: 'FETCH_SUCCESS'; payload: Issue[] }
  | { type: 'FETCH_ERROR'; payload: string }
  | { type: 'ADD_ISSUE'; payload: Issue }
  | { type: 'UPDATE_STATUS'; payload: { id: number; status: string } }
  | { type: 'DELETE_ISSUE'; payload: number };

export const initialState: State = {
  issues: [],
  loading: false,
  error: undefined
};

export function issueReducer(state: State, action: Action): State {
  switch (action.type) {
    case 'FETCH_START':
      return { ...state, loading: true, error: undefined };
    
    case 'FETCH_SUCCESS':
      return { ...state, loading: false, issues: action.payload };
    
    case 'FETCH_ERROR':
      return { ...state, loading: false, error: action.payload };
    
    case 'ADD_ISSUE':
      return { ...state, issues: [...state.issues, action.payload] };
    
    case 'UPDATE_STATUS':
      return {
        ...state,
        issues: state.issues.map(issue =>
          issue.id === action.payload.id
            ? { ...issue, status: action.payload.status as Issue['status'] }
            : issue
        )
      };
    
    case 'DELETE_ISSUE':
      return {
        ...state,
        issues: state.issues.filter(issue => issue.id !== action.payload)
      };
    
    default:
      return state;
  }
}