#!/usr/bin/env python3
"""
Art Flâneur Web Scraper
Automated exhibition data extraction for art institutions
"""

import argparse
import json
import requests
from bs4 import BeautifulSoup
import time
import re
from datetime import datetime
from urllib.parse import urljoin, urlparse
import sys
import os
from typing import List, Dict, Optional
import logging
from PIL import Image
import io

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class ArtInstitutionScraper:
    def __init__(self, job_id: int, institution_url: str, institution_id: int):
        self.job_id = job_id
        self.institution_url = institution_url
        self.institution_id = institution_id
        self.session = requests.Session()
        self.session.headers.update({
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        })
        self.exhibitions = []
        self.errors = []
        self.processed_pages = 0
        self.total_pages = 0
        
    def scrape_exhibitions(self) -> List[Dict]:
        """Main scraping function"""
        try:
            logger.info(f"Starting scraping for institution: {self.institution_url}")
            
            # Get the main page
            response = self.session.get(self.institution_url)
            response.raise_for_status()
            
            soup = BeautifulSoup(response.content, 'html.parser')
            
            # Try to find exhibition pages
            exhibition_links = self.find_exhibition_links(soup)
            self.total_pages = len(exhibition_links)
            
            logger.info(f"Found {self.total_pages} potential exhibition pages")
            
            for i, link in enumerate(exhibition_links[:50]):  # Limit to 50 for testing
                try:
                    exhibition_data = self.scrape_exhibition_page(link)
                    if exhibition_data:
                        self.exhibitions.append(exhibition_data)
                        self.update_progress(i + 1)
                    
                    # Rate limiting
                    time.sleep(1)
                    
                except Exception as e:
                    error_msg = f"Error scraping {link}: {str(e)}"
                    logger.error(error_msg)
                    self.errors.append(error_msg)
                    self.log_error("parse_error", error_msg)
                
                self.processed_pages = i + 1
                
            logger.info(f"Scraping completed. Found {len(self.exhibitions)} exhibitions")
            self.save_exhibitions()
            
            return self.exhibitions
            
        except requests.exceptions.RequestException as e:
            error_msg = f"Network error: {str(e)}"
            logger.error(error_msg)
            self.log_error("network", error_msg)
            return []
        except Exception as e:
            error_msg = f"Unexpected error: {str(e)}"
            logger.error(error_msg)
            self.log_error("unknown", error_msg)
            return []
    
    def find_exhibition_links(self, soup: BeautifulSoup) -> List[str]:
        """Find exhibition page links"""
        links = set()
        
        # Common patterns for exhibition links
        patterns = [
            'exhibition', 'exhibit', 'show', 'current', 'upcoming',
            'gallery', 'display', 'collection'
        ]
        
        for link in soup.find_all('a', href=True):
            href = link['href']
            text = link.get_text().lower()
            
            # Check if link contains exhibition-related keywords
            if any(pattern in href.lower() or pattern in text for pattern in patterns):
                full_url = urljoin(self.institution_url, href)
                if self.is_valid_exhibition_url(full_url):
                    links.add(full_url)
        
        return list(links)
    
    def is_valid_exhibition_url(self, url: str) -> bool:
        """Check if URL is a valid exhibition page"""
        parsed = urlparse(url)
        
        # Skip non-HTTP URLs, files, and common non-exhibition pages
        if not parsed.scheme.startswith('http'):
            return False
            
        skip_patterns = [
            '.pdf', '.jpg', '.png', '.gif', '.css', '.js',
            'contact', 'about', 'donate', 'membership', 'shop',
            'newsletter', 'press', 'jobs', 'accessibility'
        ]
        
        return not any(pattern in url.lower() for pattern in skip_patterns)
    
    def scrape_exhibition_page(self, url: str) -> Optional[Dict]:
        """Scrape individual exhibition page"""
        try:
            response = self.session.get(url)
            response.raise_for_status()
            
            soup = BeautifulSoup(response.content, 'html.parser')
            
            exhibition = {
                'title': self.extract_title(soup),
                'description': self.extract_description(soup),
                'artist': self.extract_artist(soup),
                'start_date': self.extract_date(soup, 'start'),
                'end_date': self.extract_date(soup, 'end'),
                'url': url,
                'image_urls': self.extract_images(soup, url),
                'institution_id': self.institution_id
            }
            
            # Only return if we have at least a title
            if exhibition['title']:
                logger.info(f"Extracted exhibition: {exhibition['title']}")
                return exhibition
                
            return None
            
        except Exception as e:
            logger.error(f"Error scraping {url}: {str(e)}")
            return None
    
    def extract_title(self, soup: BeautifulSoup) -> Optional[str]:
        """Extract exhibition title"""
        # Try multiple selectors for title
        selectors = [
            'h1', 'h2.exhibition-title', '.title', '.exhibition-name',
            '[class*="title"]', '[class*="heading"]', '.entry-title'
        ]
        
        for selector in selectors:
            element = soup.select_one(selector)
            if element:
                title = element.get_text().strip()
                if len(title) > 5 and len(title) < 200:  # Reasonable title length
                    return title
        
        # Fallback to page title
        title_tag = soup.find('title')
        if title_tag:
            return title_tag.get_text().strip()
        
        return None
    
    def extract_description(self, soup: BeautifulSoup) -> Optional[str]:
        """Extract exhibition description"""
        selectors = [
            '.description', '.summary', '.exhibition-description',
            '.content', '.entry-content', 'p'
        ]
        
        for selector in selectors:
            elements = soup.select(selector)
            for element in elements:
                text = element.get_text().strip()
                if len(text) > 50 and len(text) < 2000:  # Reasonable description length
                    return text
        
        return None
    
    def extract_artist(self, soup: BeautifulSoup) -> Optional[str]:
        """Extract artist name"""
        selectors = [
            '.artist', '.artist-name', '.creator', '.by-line',
            '[class*="artist"]', '[class*="creator"]'
        ]
        
        for selector in selectors:
            element = soup.select_one(selector)
            if element:
                artist = element.get_text().strip()
                if len(artist) > 2 and len(artist) < 100:
                    return artist
        
        return None
    
    def extract_date(self, soup: BeautifulSoup, date_type: str) -> Optional[str]:
        """Extract exhibition dates"""
        date_patterns = [
            r'\d{1,2}[-/]\d{1,2}[-/]\d{2,4}',
            r'\d{1,2}\s+\w+\s+\d{2,4}',
            r'\w+\s+\d{1,2},?\s+\d{2,4}'
        ]
        
        # Look for date-related elements
        selectors = [
            '.date', '.dates', '.exhibition-dates', '.duration',
            '[class*="date"]', '[class*="time"]'
        ]
        
        for selector in selectors:
            elements = soup.select(selector)
            for element in elements:
                text = element.get_text()
                for pattern in date_patterns:
                    matches = re.findall(pattern, text)
                    if matches:
                        return matches[0] if date_type == 'start' else matches[-1]
        
        return None
    
    def extract_images(self, soup: BeautifulSoup, base_url: str) -> List[str]:
        """Extract exhibition images"""
        images = []
        
        # Find all images
        img_tags = soup.find_all('img')
        
        for img in img_tags:
            src = img.get('src') or img.get('data-src')
            if src:
                full_url = urljoin(base_url, src)
                if self.is_valid_image_url(full_url):
                    images.append(full_url)
        
        # Limit to reasonable number of images
        return images[:10]
    
    def is_valid_image_url(self, url: str) -> bool:
        """Check if URL is a valid image"""
        image_extensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp']
        url_lower = url.lower()
        
        # Check extension
        if any(url_lower.endswith(ext) for ext in image_extensions):
            return True
        
        # Skip obviously non-image URLs
        skip_patterns = ['logo', 'icon', 'button', 'arrow', 'social']
        if any(pattern in url_lower for pattern in skip_patterns):
            return False
        
        return True
    
    def update_progress(self, processed: int):
        """Update job progress"""
        if self.total_pages > 0:
            progress = int((processed / self.total_pages) * 100)
            print(f"PROGRESS:{progress}")  # This will be captured by Node.js
    
    def save_exhibitions(self):
        """Save exhibitions to database via API"""
        try:
            for exhibition in self.exhibitions:
                # Make API call to save exhibition
                response = requests.post(
                    'http://localhost:5000/api/exhibitions',
                    json=exhibition,
                    headers={'Content-Type': 'application/json'}
                )
                if response.status_code == 201:
                    logger.info(f"Saved exhibition: {exhibition['title']}")
                else:
                    logger.error(f"Failed to save exhibition: {response.text}")
                    
        except Exception as e:
            logger.error(f"Error saving exhibitions: {str(e)}")
    
    def log_error(self, error_type: str, message: str):
        """Log error via API"""
        try:
            error_data = {
                'institution_id': self.institution_id,
                'scraping_job_id': self.job_id,
                'error_type': error_type,
                'message': message,
                'severity': 'medium',
                'status': 'open'
            }
            
            response = requests.post(
                'http://localhost:5000/api/error-logs',
                json=error_data,
                headers={'Content-Type': 'application/json'}
            )
            
        except Exception as e:
            logger.error(f"Failed to log error: {str(e)}")

def main():
    parser = argparse.ArgumentParser(description='Art Institution Scraper')
    parser.add_argument('--job-id', type=int, required=True, help='Scraping job ID')
    parser.add_argument('--institution-url', required=True, help='Institution website URL')
    parser.add_argument('--institution-id', type=int, required=True, help='Institution ID')
    
    args = parser.parse_args()
    
    scraper = ArtInstitutionScraper(
        job_id=args.job_id,
        institution_url=args.institution_url,
        institution_id=args.institution_id
    )
    
    try:
        exhibitions = scraper.scrape_exhibitions()
        print(f"SUCCESS: Scraped {len(exhibitions)} exhibitions")
        sys.exit(0)
    except Exception as e:
        print(f"ERROR: {str(e)}")
        sys.exit(1)

if __name__ == "__main__":
    main()
