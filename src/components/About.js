"use client"

import { motion } from "framer-motion"
import { Brain, Code, Database, TrendingUp } from "lucide-react"

const About = () => {
  const skillCategories = {
    primary: {
      label: "Primary Focus",
      skills: [
        { icon: Brain, name: "Machine Learning", gradient: "from-purple-500 to-pink-500" },
        { icon: TrendingUp, name: "Analytics", gradient: "from-orange-500 to-red-500" },
      ]
    },
    experienced: {
      label: "Experienced",
      skills: [
        { icon: Code, name: "Python/R", gradient: "from-blue-500 to-cyan-500" },
        { icon: Database, name: "Big Data", gradient: "from-green-500 to-teal-500" },
      ]
    }
  }

  return (
    <section className="relative py-20 bg-gray-900 text-white z-10">
      <div className="max-w-6xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <h2 className="text-5xl font-bold mb-6 gradient-text">About Me</h2>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto">
            Bridging the gap between data complexity and business clarity
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-12 items-stretch">
          {/* Mission Statement */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="h-full"
          >
            <div className="glass-effect rounded-2xl p-8 border border-gray-700 hover:border-lavender-500 transition-all duration-300 hover:scale-[1.02] h-full flex flex-col">
              <div className="flex items-center mb-6">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-r from-lavender-500 to-purple-500 flex items-center justify-center mr-4">
                  <Brain className="w-5 h-5 text-white" />
                </div>
                <h3 className="font-bold text-2xl text-white">Mission Statement</h3>
              </div>
              <p className="text-gray-300 leading-relaxed text-lg flex-grow">
                To democratize AI and make complex data insights accessible to everyone. I believe in the power of
                data-driven decisions to create positive change in businesses and society.
              </p>

              <div className="mt-8 flex flex-wrap gap-2">
                {["Innovation", "Impact", "Integrity"].map((value) => (
                  <span key={value} className="px-4 py-2 bg-lavender-500/20 text-lavender-300 rounded-full text-sm font-medium">
                    {value}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Core Expertise */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="h-full"
          >
            <div className="glass-effect rounded-2xl p-8 border border-gray-700 hover:border-lavender-500 transition-all duration-300 h-full">
              <h3 className="text-2xl font-bold mb-8 text-white">Core Expertise</h3>

              {Object.entries(skillCategories).map(([key, category], catIndex) => (
                <motion.div
                  key={key}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: catIndex * 0.2 }}
                  className="mb-6 last:mb-0"
                >
                  <h4 className="text-sm font-semibold uppercase tracking-wider text-gray-400 mb-4">
                    {category.label}
                  </h4>
                  <div className="flex flex-wrap gap-3">
                    {category.skills.map((skill, index) => (
                      <motion.div
                        key={skill.name}
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        transition={{ delay: catIndex * 0.2 + index * 0.1 }}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-800/50 border border-gray-700 hover:border-lavender-500 transition-all duration-300 hover:scale-105"
                      >
                        <div
                          className={`w-8 h-8 rounded-md bg-gradient-to-r ${skill.gradient} flex items-center justify-center`}
                        >
                          <skill.icon className="w-4 h-4 text-white" />
                        </div>
                        <span className="font-medium text-white">{skill.name}</span>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

export default About
