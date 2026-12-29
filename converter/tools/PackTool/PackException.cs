namespace PackTool;

/// <summary>사용자가 고칠 수 있는 오류. 메시지만 보여 준다.</summary>
sealed class PackException(string message) : Exception(message);
