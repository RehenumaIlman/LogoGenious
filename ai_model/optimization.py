# ai_model/optimization.py - Performance optimization
import functools
import time
from concurrent.futures import ThreadPoolExecutor
import numpy as np

def cache_embeddings(func):
    """Embedding cache decorator"""
    cache = {}
    
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        cache_key = str(args) + str(kwargs)
        if cache_key in cache:
            return cache[cache_key]
        result = func(*args, **kwargs)
        cache[cache_key] = result
        return result
    
    return wrapper

@cache_embeddings
def get_cached_embedding(text):
    """Text embedding with cache"""
    return embedding

def batch_process_images(image_paths, batch_size=32):
    """Batch process images for better performance"""
    results = []
    with ThreadPoolExecutor(max_workers=4) as executor:
        for i in range(0, len(image_paths), batch_size):
            batch = image_paths[i:i + batch_size]
            batch_results = list(executor.map(process_single_image, batch))
            results.extend(batch_results)
    return results
