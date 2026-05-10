import React from 'react'
import Header from '../components/Header'
import SpecialityMenu from '../components/SpecialityMenu'
import TopDoctors from '../components/TopDoctors'
import Banner from '../components/Banner'
import Faq from '../components/Faq'
import Testimonial from './Testimonial'
import InsuranceSection from './InsuranceSection'
import TopHelpers from '../components/Tophelpers'
import BrowsePlans from './Browseplans'
import HomePlansSection from '../components/HomePlansSection'

const Home = () => {
  return (
    <div>
      <Header />
      <SpecialityMenu />
      <TopDoctors /> 
      
    
      <HomePlansSection  />
      <Testimonial />
      <InsuranceSection />
      <Faq/>
      <Banner />
    </div>
  )
}

export default Home