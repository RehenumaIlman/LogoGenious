# ai_model/visualization.py - Training data visualization
import matplotlib.pyplot as plt
import numpy as np
from sklearn.manifold import TSNE

def visualize_embeddings(embeddings, labels, image_paths):
    """Visualize logo embeddings"""
    tsne = TSNE(n_components=2, random_state=42)
    embeddings_2d = tsne.fit_transform(embeddings)
    
    plt.figure(figsize=(12, 8))
    scatter = plt.scatter(embeddings_2d[:, 0], embeddings_2d[:, 1], c=labels, cmap='viridis')
    plt.colorbar(scatter)
    plt.title('Logo Embeddings Visualization')
    plt.xlabel('t-SNE Component 1')
    plt.ylabel('t-SNE Component 2')
    
    plt.savefig('data/processed/embeddings_visualization.png', dpi=300, bbox_inches='tight')
    plt.close()
    
    return 'data/processed/embeddings_visualization.png'
