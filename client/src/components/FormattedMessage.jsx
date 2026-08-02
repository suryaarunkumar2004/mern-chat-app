import React from 'react';

function FormattedMessage({ text }) {
  if (!text) return null;
  
  const formatText = (text) => {
    let formatted = text;
    
    formatted = formatted.replace(/```([\s\S]*?)```/g, '<pre class="block-code"><code>$1</code></pre>');
    
    formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    formatted = formatted.replace(/__(.*?)__/g, '<strong>$1</strong>');
    
    formatted = formatted.replace(/\*(.*?)\*/g, '<em>$1</em>');
    formatted = formatted.replace(/_(.*?)_/g, '<em>$1</em>');
    
    formatted = formatted.replace(/~~(.*?)~~/g, '<del>$1</del>');
    
    formatted = formatted.replace(/`(.*?)`/g, '<code class="inline-code">$1</code>');
    
    formatted = formatted.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="message-link">$1</a>');
    
    formatted = formatted.replace(/^### (.*?)$/gm, '<h3>$1</h3>');
    formatted = formatted.replace(/^## (.*?)$/gm, '<h2>$1</h2>');
    formatted = formatted.replace(/^# (.*?)$/gm, '<h1>$1</h1>');
    
    formatted = formatted.replace(/^> (.*?)$/gm, '<blockquote>$1</blockquote>');
    
    formatted = formatted.replace(/^[-*] (.*?)$/gm, '<li>$1</li>');
    formatted = formatted.replace(/(<li>.*?<\/li>)/gs, '<ul>$1</ul>');
    
    formatted = formatted.replace(/\n/g, '<br>');
    
    return formatted;
  };

  const hasFormatting = /[\*_`~\[\]#>-]/.test(text);
  
  if (!hasFormatting || text.startsWith('data:image') || 
      (text.startsWith('http') && text.match(/\.(jpeg|jpg|gif|png|webp)$/i))) {
    return <p className="text">{text}</p>;
  }

  return (
    <div className="formatted-message">
      <span dangerouslySetInnerHTML={{ __html: formatText(text) }} />
    </div>
  );
}

export default FormattedMessage;
