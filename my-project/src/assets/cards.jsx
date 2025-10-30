import React from 'react'

const cards = () => {
  return (
    <div>
      
        <h2>Cards Component</h2>
        {/* This is the cards component.
        It displays a list of cards.
        Each card contains a title and a description.
        Cards can be used to display various types of content. */}
        <div className="cards-container">
            <div className="card">
            <img src="pexels-divinetechygirl-1181424.jpg" alt="Image 1" />
            <h3>Card Title 1</h3>
            <p>Card Description 1</p>
            </div>
            <div className="card">
            <img src="pexels-linkedin-1251828.jpg" alt="Image 2" />
            <h3>Card Title 2</h3>
            <p>Card Description 2</p>
            </div>
            <div className="card">
            <img src="pexels-olly-845457.jpg" alt="Image 3" />
            <h3>Card Title 3</h3>
            <p>Card Description 3</p>
            </div>
            <div className="card">
            <img src="pexels-pixabay-39866.jpg" alt="Image 4" />
            <h3>Card Title 4</h3>
            <p>Card Description 4</p>
            </div>
        </div>
    </div>      
  )
}

export default cards;

  
